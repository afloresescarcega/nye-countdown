// What the show says and when. Pure data and time math: no drawing, no audio.
(() => {
  'use strict';

  const HOUR = 3600;
  const EVENING = 6 * HOUR; // 6 PM in Houston
  const LAST_HOUR = HOUR;

  const print = (landmarkId, title) => ({ type: 'landmark', landmarkId, title });
  const story = (editorialId, date, headline, body) => ({ type: 'editorial', editorialId, date, headline, body });
  const ask = (headline, body) => ({ type: 'leadup', kind: 'ask', headline, body });
  const midnights = { type: 'leadup', kind: 'midnights' };

  const artemis = story('artemis', 'April 2026', 'Around the Moon. Back home.',
    'Artemis II took four astronauts farther from Earth than ever before.');
  const worldcup = story('worldcup', 'Summer 2026', 'The world came to play.',
    'The World Cup came to Texas. Seven Houston matches. Nine in Dallas.');
  const concerts = {
    type: 'editorial', editorialId: 'concerts', headline: 'Two Texas stages.',
    shows: [
      { artist: 'A. R. Rahman', venue: 'Jones Hall, Houston', date: 'July 24–25, 2026' },
      { artist: 'Shreya Ghoshal', venue: 'Smart Financial Centre, Sugar Land', date: 'September 18, 2026' }
    ]
  };
  const midterms = story('midterms', 'November 3, 2026', '9.8 million voices.',
    'Texans turned out for the midterms. A year to make your voice heard.');
  const starbase = story('starbase', 'December 2026', 'One flight. Two catches.',
    'Starship Flight 16 brought both ship and booster home to Starbase.');

  // Each loop runs 45 seconds a slot: 15 on the clock, 30 on the feature.
  const ahead = [
    print('houston', 'Houston, 2027 is on its way.'), artemis,
    print('spacecenter', 'Houston, we have a countdown.'), midnights,
    print('dallas', 'A little sparkle from Dallas.'), worldcup, concerts,
    print('austin', 'Austin’s warming up.'), midterms,
    print('sanantonio', 'San Antonio, all lit up.'), starbase
  ];
  const evening = [
    print('houston', 'Houston, the night is ours.'), artemis,
    ask('Who came the farthest tonight?', 'Give them the good chair.'),
    print('spacecenter', 'Houston, we have a countdown.'), midnights,
    print('dallas', 'A little sparkle from Dallas.'), worldcup,
    ask('Best thing you ate in 2026?', 'Settle it before midnight.'), concerts,
    print('austin', 'Austin’s out tonight.'), midterms, midnights,
    print('sanantonio', 'San Antonio, all lit up.'), starbase,
    ask('What was your best day of 2026?', 'Tell someone who wasn’t there.')
  ];
  const lastHour = [
    print('houston', 'Houston, we’re up next.'), midnights, artemis,
    ask('Take the group photo now.', 'Everybody in. Yes, you too.'),
    print('spacecenter', 'Houston, we have a countdown.'), worldcup,
    print('dallas', 'A little sparkle from Dallas.'), concerts,
    ask('Who haven’t you called yet?', 'There’s still time before midnight.'),
    print('austin', 'Austin’s out tonight.'), midterms,
    print('sanantonio', 'San Antonio, all lit up.'), starbase
  ];

  // Eleven 6-second clock breaks and 174 seconds of features fill T-300 to T-60.
  // Give the two concert dates more reading time than the single-line landmarks.
  const finalClock = 6;
  const durations = { landmark: 14, editorial: 18, leadup: 12 };
  const final = [
    print('houston', 'Houston, we’re up next.'), artemis,
    print('spacecenter', 'Houston, we have a new year.'), worldcup,
    print('dallas', 'A little sparkle from Dallas.'), concerts, midterms,
    print('austin', 'Goodnight, 2026. Love, Austin.'), starbase,
    print('sanantonio', 'San Antonio, all lit up.'),
    ask('Find your glass. Find your people.', 'The toast is right before the final ten.')
  ].map(slot => ({ ...slot, duration: slot === concerts ? 20 : durations[slot.type] }));
  const toast = { type: 'editorial', editorialId: null, date: '',
    start: 18, contact: 12, end: 10,
    headline: 'Here’s to 2027, Houston.', body: 'Glasses up.' };

  // Every phase opens on the clock at its anchor (seconds before midnight).
  function leadUp(rem) {
    if (rem > EVENING) return { slots: ahead, anchor: EVENING };
    if (rem > LAST_HOUR) return { slots: evening, anchor: EVENING };
    return { slots: lastHour, anchor: LAST_HOUR };
  }

  // Work from time remaining so seeks, replay and late joins use the same frame.
  function featureAt(rem) {
    if (rem > 300) {
      const { slots, anchor } = leadUp(rem);
      const clock = 15, duration = 30;
      const cycle = clock + duration;
      const period = cycle * slots.length;
      const elapsed = ((anchor - rem) % period + period) % period;
      const index = Math.floor(elapsed / cycle);
      return { slot: slots[index], index, phase: elapsed % cycle, clock, duration };
    }
    let phase = 300 - rem;
    for (const [index, slot] of final.entries()) {
      const length = finalClock + slot.duration;
      if (phase < length) return { slot, index, phase, clock: finalClock, duration: slot.duration };
      phase -= length;
    }
  }

  function subtitle(rem) {
    const days = Math.floor(rem / 86400);
    if (days > 1) return `New Year’s Eve is in ${days} days.`;
    if (days === 1) return 'New Year’s Eve is tomorrow.';
    if (rem > EVENING) return 'It’s New Year’s Eve, Houston.';
    if (rem > LAST_HOUR) return 'Tonight, Houston.';
    if (rem > 300) return 'The last hour of 2026.';
    return 'Almost our time, Houston.';
  }

  // UTC offsets in force at New Year. Midnight there is 2027-01-01T00:00 local.
  const cities = [
    ['Kiritimati', 14], ['Auckland', 13], ['Sydney', 11], ['Tokyo', 9], ['Manila', 8],
    ['Bangkok', 7], ['New Delhi', 5.5], ['Dubai', 4], ['Nairobi', 3], ['Johannesburg', 2],
    ['Lagos', 1], ['London', 0], ['Rio de Janeiro', -3], ['Santo Domingo', -4],
    ['New York', -5], ['Houston', -6]
  ].map(([name, offset]) => ({ name, at: Date.UTC(2027, 0, 1) - offset * HOUR * 1000 }));

  // The latest arrival, whoever is next, and always Houston at the end.
  function midnightRows(now) {
    const next = cities.findIndex(city => city.at > now);
    if (next < 0) return cities.slice(-5);
    const start = Math.max(0, Math.min(next - 1, cities.length - 5));
    return [...cities.slice(start, start + 4), cities.at(-1)];
  }

  window.showSchedule = { final, toast, featureAt, leadUp, subtitle, cities, midnightRows };
})();
