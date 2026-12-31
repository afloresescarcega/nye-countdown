// The two lead-up cards that are not artwork: midnights around the world, and
// something for the room to do. Styled in show-layout.css.
(() => {
  'use strict';

  const root = document.getElementById('leadup-card');
  const clock = new Intl.DateTimeFormat('en-US',
    { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
  let shown = null;
  let lastMinute = null;
  let countdown = null;

  function make(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  function wait(ms) {
    const minutes = Math.ceil(ms / 60000);
    const h = Math.floor(minutes / 60);
    if (h >= 24) return `in ${Math.floor(h / 24)} day${h >= 48 ? 's' : ''} ${h % 24} hr`;
    if (h) return `in ${h} hr ${minutes % 60} min`;
    return `in ${minutes} min`;
  }

  // New York's midnight is the last one before ours. From then on Houston leads.
  function houstonIsNext(now) {
    const [newYork, houston] = window.showSchedule.cities.slice(-2);
    return now >= newYork.at && now < houston.at;
  }

  function drawHoustonNext(rows) {
    const houston = rows.at(-1);
    countdown = make('p', 'houston-countdown tabular-nums', '');
    const labels = make('div', 'arrived-labels', '');
    labels.append(make('h3', '', 'Already in 2027'), make('span', '', 'Houston time'));
    const list = make('ul', 'midnight-list', '');
    for (const city of rows.slice(0, -1)) {
      const row = make('li', '', '');
      row.append(make('span', 'midnight-place', city.name),
        make('span', 'midnight-time tabular-nums', clock.format(city.at)));
      list.append(row);
    }
    root.replaceChildren(make('h2', 'leadup-headline font-display', 'Houston is next.'), countdown,
      make('p', 'houston-until', `Until ${clock.format(houston.at)} in Houston`), labels, list);
  }

  function drawMidnights(now) {
    const rows = window.showSchedule.midnightRows(now);
    if (houstonIsNext(now)) return drawHoustonNext(rows);
    const next = rows.find(city => city.at > now);
    const arrived = rows[0].at <= now;
    const list = make('ol', 'midnight-list', '');
    for (const city of rows) {
      const row = make('li', '', '');
      row.classList.toggle('arrived', city.at <= now);
      row.classList.toggle('next', city === next);
      row.append(make('span', 'midnight-place', city.name),
        make('span', 'midnight-time tabular-nums', clock.format(city.at)),
        make('span', 'midnight-status tabular-nums', city.at <= now ? 'Happy New Year!' : wait(city.at - now)));
      list.append(row);
    }
    root.replaceChildren(
      make('h2', 'leadup-headline font-display', arrived ? '2027 is headed our way.' : 'Where 2027 lands first.'),
      list, make('p', 'midnight-note', 'New Year’s Eve, Houston time'));
  }

  window.leadUpCard = {
    countsDown: false,
    show(slot, now) {
      shown = slot;
      lastMinute = null;
      countdown = null;
      this.countsDown = slot.kind === 'midnights' && houstonIsNext(now);
      root.dataset.kind = this.countsDown ? 'houston-next' : slot.kind;
      if (slot.kind === 'ask') {
        root.replaceChildren(make('h2', 'leadup-headline font-display', slot.headline),
          make('p', 'leadup-body', slot.body));
      } else this.update(now);
    },
    update(now) {
      if (shown?.kind !== 'midnights') return;
      const minute = Math.floor(now / 60000);
      if (minute !== lastMinute) {
        lastMinute = minute;
        drawMidnights(now);
      }
      // Whole seconds change on the same frame as every other clock in the show.
      if (countdown) countdown.textContent = formatCountdown((TARGET_MIDNIGHT_MS - now) / 1000);
    }
  };
})();
