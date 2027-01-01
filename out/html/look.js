// Z — 2.48 (the user's orders of 1 I 2027): what the look of the game (look.css) needs beyond style rules. game.js calls it right after it has drawn
// the side panel, a page or the choices, so nothing is shown first in another form. Only the presentation changes: no rule of the game is here.
(function (root) {
  'use strict';
  const $ = (selector, within) => (within || document).querySelector(selector);
  const $$ = (selector, within) => Array.from((within || document).querySelectorAll(selector));
  const element = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const polish = () => root.currentLanguage === 'pl';
  const L = (en, pl) => (polish() ? pl : en);
  const plain = text => String(text).replace(/\s+/g, ' ').trim();

  // What the player has folded and opened is a setting of the browser, like the language.
  const remembered = key => {
    try { return JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { return {}; }
  };
  const remember = (key, value) => {
    try { root.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* a browser without storage remembers nothing */ }
  };

  // ---- The picture of a card without one of its own: one of the general pictures of its deck, always the same one for the same card ----
  const PICTURES = Object.freeze({
    'main.party': ['polish_event_strike_rejection', 'polish_party_jewish_cooperation', 'polish_party_electoral_base', 'polish_party_organizations'],
    'main.govt': ['polish_gov_public_works', 'polish_event_cabinet_1922', 'polish_gov_investment'],
    'main.parliament': ['polish_list_agreement', 'polish_cabinet_formation', 'polish_party_form_of_power'],
  });
  function cardPicture(deckId, cardId) {
    const list = PICTURES[deckId] || PICTURES['main.party'];
    let n = 0;
    for (const letter of String(cardId)) n = (n * 31 + letter.charCodeAt(0)) >>> 0;
    return 'img/polish/' + list[n % list.length] + '.jpg';
  }
  // The page of a card shows the picture of the card beside its text, unless the page has a picture already.
  function cardPhoto(content, title, src) {
    const heading = $('h1', content);
    if (!heading || !src || plain(heading.textContent) !== plain(title) || $('.pl-card-photo, .face-figure', content)) return;
    const photo = element('img', 'pl-card-photo');
    photo.src = src;
    photo.alt = '';
    heading.after(photo);
  }

  // ---- Polish typography: a word of one letter does not stay at the end of a line, and the name of the party is not split ----
  const glued = text => text.replace(/(^|[\s(„])([aiouwzAIOUWZ]) (?=\S)/g, '$1$2\u00a0')
    .replace(/(Centrum|Lewica|Milicja|Milicji|Milicję) PPS/g, '$1\u00a0PPS').replace(/\bII (RP|Rzeczypospolitej)/g, 'II\u00a0$1');
  function glue(within) {
    if (!polish() || !within) return;
    const walker = document.createTreeWalker(within, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = glued(walker.currentNode.data);
      if (text !== walker.currentNode.data) walker.currentNode.data = text;
    }
  }

  // ---- The side panel ----------------------------------------------------------------------------------------------------------
  // The factions: the sentences „name — strength: 40, dissent: low” become a small table under the bar, with the colours of the bar.
  function currents(panel) {
    const factions = $('.pl-factions', panel);
    if (!factions) return;
    const legend = $$('.pl-faclegend > span', factions);
    let body = null;
    for (const p of $$('p', factions.closest('.pl-block'))) {
      const name = $('strong', p), match = plain(p.textContent).match(/—\s*([^:]+):\s*([^,]+),\s*([^:]+):\s*(.+?)\.?$/);
      const entry = name && match && legend.find(e => plain(e.textContent).startsWith(plain(name.textContent)));
      if (!entry) continue;
      if (!body) {
        const table = element('table', 'pl-currents'), head = table.createTHead().insertRow();
        for (const word of [L('Current', 'Nurt'), match[1], match[3]]) head.append(element('th', '', word.charAt(0).toUpperCase() + word.slice(1)));
        body = table.createTBody();
        p.before(table);
      }
      const row = body.insertRow(), first = row.insertCell();
      first.append($('i', entry).cloneNode(), name);
      row.insertCell().textContent = plain(entry.textContent).replace(/.*\s(\d+)$/, '$1');
      row.insertCell().textContent = match[4];
      p.remove();
    }
    if (body) $('.pl-faclegend', factions).remove();
  }

  // The polls: a list chooses the voters shown (all, or one social group), and under it stands the support of PPS in each group. The list keeps
  // its choice while the page is open.
  let group = 0;
  function polls(panel) {
    const table = $('table.pl-groups', panel);
    if (!table) return;
    const number = e => parseFloat(e.textContent.replace(',', '.')) || 0;
    const rows = $$('p.pl-gauge-row', panel).filter(p => $('.pl-pollbar', p)), lines = $$('tbody tr', table);
    if (!rows.length) return;
    const names = $$('thead th', table).slice(1).map(th => plain(th.textContent.replace(/\u00ad/g, '')));
    const shares = rows.map((p, i) => {
      const label = $('strong', p).textContent, line = lines.find(tr => label.includes(plain($('th', tr).textContent))) || lines[i];
      return [number($('.pl-num', p))].concat(line ? $$('td', line).map(number) : []);
    });
    for (const p of rows) {
      p.classList.add('pl-poll-row');
      const trend = $('.pl-val .pl-trend', p);
      if (trend) $('strong', p).append(trend);
    }
    const largest = list => Math.max(...list.filter(n => n > 0), 0) || 1;
    const draw = () => {
      const most = largest(shares.map(s => s[group] || 0));
      rows.forEach((p, i) => {
        const share = shares[i][group] || 0;
        $('.pl-pollbar > span', p).style.width = 100 * share / most + '%';
        $('.pl-num', p).textContent = Math.round(share) + '%';
      });
    };
    const pick = element('p', 'pl-pick'), label = element('label', '', L('Show: ', 'Pokaż: ')), select = element('select');
    [L('all voters', 'wszyscy wyborcy')].concat(names).forEach((name, i) => {
      const option = element('option', '', name);
      option.value = i;
      select.append(option);
    });
    select.value = group;
    select.onchange = () => { group = Number(select.value); draw(); };
    label.append(select);
    pick.append(label);
    rows[0].before(pick);
    draw();
    const own = rows.findIndex(p => p.classList.contains('pl-pps')), block = table.closest('.pl-block');
    if (own < 0) return;
    $('h1', block).textContent = L('PPS by social group', 'PPS w grupach społecznych');
    const colour = $('.pl-pollbar > span', rows[own]).style.backgroundColor, most = largest(shares[own].slice(1));
    names.forEach((name, k) => {
      const p = element('p', 'pl-row pl-gauge-row pl-poll-row'), value = element('span', 'pl-val'), track = element('span', 'pl-pollbar'), bar = element('span');
      bar.style.width = 100 * shares[own][k + 1] / most + '%';
      bar.style.backgroundColor = colour;
      track.append(bar);
      value.append(track, element('span', 'pl-num', shares[own][k + 1] + '%'));
      p.append(element('strong', '', name + ':'), value);
      table.before(p);
    });
    for (const p of $$('p.pl-row', block)) if (!$('.pl-pollbar', p)) p.remove();
    table.remove();
  }

  // The characteristics: the description of a scale opens under it; the browser remembers which ones are open.
  const ABOUT_KEY = 'pps_open_descriptions';
  function descriptions(panel) {
    $$('.pl-profile', panel).forEach((profile, i) => {
      const line = $('.pl-profile-line', profile), state = $('.pl-profile-state', profile);
      if (!line) return;
      const foot = element('span', 'pl-profile-foot'), button = element('button', 'pl-about');
      button.type = 'button';
      (state || line).before(foot);
      if (state) {
        state.innerHTML = state.innerHTML.replace(/;\s+/, ';<br>');
        foot.append(state);
      }
      foot.append(button);
      const show = open => {
        profile.classList.toggle('pl-shown', open);
        button.textContent = L('about ', 'opis ') + (open ? '[–]' : '[+]');
        button.setAttribute('aria-expanded', String(open));
      };
      show(!!remembered(ABOUT_KEY)[i]);
      button.onclick = () => {
        const open = !profile.classList.contains('pl-shown');
        remember(ABOUT_KEY, Object.assign(remembered(ABOUT_KEY), {[i]: open}));
        show(open);
      };
      // A name such as „robotniczo-włościański” is not split at its hyphen.
      for (const e of $$('.pl-axis-pole, .pl-profile-state', profile)) e.innerHTML = e.innerHTML.replace(/([^\s<>]+-[^\s<>]+)/, '<span class="pl-together">$1</span>');
    });
  }

  // The facts: a short value stands at the right of its label without a full stop; a long one goes under the label, each part on a line of its own.
  const SHORTENED = /(^|\s)(mies|ok|tys|mln|r|proc)\.$/;
  function facts(panel) {
    for (const block of $$('.pl-block', panel)) {
      // „Siła organizacji: słaba” in each of the three branches: the words common to all stand once above them.
      const rows = $$('p.pl-row', block).filter(p => {
        const value = $('.pl-val', p);
        return value && !value.children.length && /^(siła organizacji|organisation strength): /i.test(plain(value.textContent));
      });
      if (rows.length < 2) continue;
      let common = '';
      for (const p of rows) {
        const value = $('.pl-val', p), text = plain(value.textContent), at = text.indexOf(': ');
        common = text.slice(0, at);
        value.textContent = text.slice(at + 2);
      }
      rows[0].before(element('p', 'pl-note', common));
    }
    for (const p of $$('p.pl-row', panel)) {
      const value = $('.pl-val', p), label = $(':scope > strong', p);
      if (!value || !label || value.children.length) continue;
      let text = value.textContent.replace(/[^\S\u00a0]+/g, ' ').trim();
      const sentences = /\. \S/.test(text);
      if (!sentences && !SHORTENED.test(text)) text = text.replace(/([^.])\.$/, '$1');
      value.textContent = text;
      if (label.offsetHeight < 1.9 * parseFloat(root.getComputedStyle(label).fontSize) && p.scrollWidth <= p.clientWidth && label.scrollWidth <= label.clientWidth + 1) continue;
      p.classList.add('pl-long');
      const parts = sentences ? text.replace(/\.$/, '').split(/\. (?=\S)/) : text.split(/ — |; /);
      if (parts.length < 2) continue;
      value.textContent = '';
      for (const part of parts) {
        const line = element('span', sentences ? 'pl-part pl-item' : 'pl-part'), at = part.lastIndexOf(': ');
        if (sentences && at > 0) line.append(part.slice(0, at + 2), element('b', '', part.slice(at + 2)));
        else line.textContent = part;
        value.append(line);
      }
    }
  }

  // The boxes fold at a click on their bar; four long ones of the Party tab start folded.
  const FOLDED_KEY = 'pps_folded_boxes';
  const FOLDED_FIRST = ['Organisations', 'Organizacje', 'Trade unions', 'Związki zawodowe', 'Milicja PPS', 'PPS Militia', 'Akcja Socjalistyczna',
    'Central Executive Committee', 'Centralny Komitet Wykonawczy'];
  const nameOf = heading => plain(heading.textContent.replace(/[\d·].*/, ''));
  function folding(panel) {
    const boxes = $$('.pl-block', panel).filter(box => $('h1', box)), stored = remembered(FOLDED_KEY);
    const all = element('a', 'pl-all');
    const label = () => {
      all.textContent = $('.pl-closed', panel) ? L('open all', 'rozwiń wszystko') : L('close all', 'zwiń wszystko');
    };
    const fold = (box, closed) => {
      box.classList.toggle('pl-closed', closed);
      $('h1', box).setAttribute('aria-expanded', String(!closed));
      return closed;
    };
    for (const box of boxes) {
      const heading = $('h1', box), name = nameOf(heading);
      fold(box, name in stored ? stored[name] : FOLDED_FIRST.includes(name));
      heading.onclick = () => {
        remember(FOLDED_KEY, Object.assign(remembered(FOLDED_KEY), {[name]: fold(box, !box.classList.contains('pl-closed'))}));
        label();
      };
    }
    if (!boxes.length) return;
    all.href = '#';
    all.onclick = event => {
      event.preventDefault();
      const closed = !$('.pl-closed', panel), next = remembered(FOLDED_KEY);
      for (const box of boxes) next[nameOf($('h1', box))] = fold(box, closed);
      remember(FOLDED_KEY, next);
      label();
    };
    label();
    panel.append(all);
  }

  function dressPanel(panel) {
    if (!panel || !panel.children.length) return;
    currents(panel);
    polls(panel);
    descriptions(panel);
    glue(panel);
    facts(panel);
    folding(panel);
  }

  // ---- The pages ---------------------------------------------------------------------------------------------------------------
  // The pages opened from the black strip: they return where they were opened (window.openPage in game.js).
  const SIDE_PAGE = /^(library|achievements|credits)(\.|$)/;
  const isSidePage = sceneId => SIDE_PAGE.test(sceneId || '');
  function dressChoices(content, choices, sceneId) {
    const list = $$('ul.choices', content).pop();
    if (!list) return;
    const ids = (choices || []).map(choice => String((choice && choice.id) || '').replace(/^@/, ''));
    list.classList.toggle('pl-start', ids.includes('root.start') && ids.includes('root.chapter2_intro'));
    if (isSidePage(sceneId)) {
      list.classList.toggle('pl-chapters', sceneId === 'library');
      // The last option leads back: one button at the bottom and one in the bar of the title.
      const back = list.lastElementChild, link = back && $('a', back), heading = $('h1', content);
      if (link) {
        back.classList.add('pl-back');
        if (heading && !$('button', heading)) {
          const button = element('button', 'pl-back-top', link.textContent.trim());
          button.type = 'button';
          button.onclick = () => { link.click(); root.scrollTo(0, 0); };
          heading.append(button);
        }
      }
    }
    glue(list);
  }
  function dressPage(content, sceneId) {
    if (isSidePage(sceneId)) {
      for (const p of $$('p', content)) {
        const text = plain(p.textContent), first = p.firstElementChild;
        // A line whose condition is false leaves an empty paragraph; one with nothing but bold words is a subheading.
        if (!text && !$('svg, table, img', p)) p.remove();
        else if (first && first.tagName === 'STRONG' && plain(first.textContent) === text) p.classList.add('pl-subhead');
      }
    }
    glue(content);
  }

  root.PolishLook = {cardPicture, cardPhoto, glue, glued, dressPanel, dressChoices, dressPage, isSidePage, PICTURES};
}(typeof window !== 'undefined' ? window : globalThis));
