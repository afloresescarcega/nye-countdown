// The two lead-up cards that are not artwork: midnights around the world, and
// something for the room to do. Styled in show-layout.css.
(() => {
  'use strict';

  const root = document.getElementById('leadup-card');
  const clock = new Intl.DateTimeFormat('en-US',
    { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
  let shown = null;
  let lastMinute = null;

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

  function drawMidnights(now) {
    const rows = window.showSchedule.midnightRows(now);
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
    show(slot, now) {
      shown = slot;
      lastMinute = null;
      root.dataset.kind = slot.kind;
      if (slot.kind === 'ask') {
        root.replaceChildren(make('h2', 'leadup-headline font-display', slot.headline),
          make('p', 'leadup-body', slot.body));
      } else this.update(now);
    },
    update(now) {
      const minute = Math.floor(now / 60000);
      if (shown?.kind !== 'midnights' || minute === lastMinute) return;
      lastMinute = minute;
      drawMidnights(now);
    }
  };
})();
