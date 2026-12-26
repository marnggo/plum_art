import { board, savedStrip } from './board.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SESSIONS, clock, minutesLabel, momentIn, nextSaved, trackAt } from './plum.ts';

const count = (f: (s: (typeof SESSIONS)[number]) => boolean) => SESSIONS.filter(f).length;

test('the programme has 40 sessions, 16 in each track and 8 shared, with unique addresses', () => {
  assert.equal(SESSIONS.length, 40);
  assert.deepEqual([count((s) => s.track === 'craft'), count((s) => s.track === 'code'), count((s) => s.track === 'everyone')], [16, 16, 8]);
  assert.equal(new Set(SESSIONS.map((s) => s.slug)).size, 40);
});

test('no session overlaps another one in its room, or a shared session', () => {
  for (const a of SESSIONS) for (const b of SESSIONS)
    if (a !== b && a.day === b.day && (a.track === b.track || a.track === 'everyone'))
      assert.ok(a.end <= b.start || b.end <= a.start, `${a.title} overlaps ${b.title}`);
});

test('no speaker is in two places at once', () => {
  for (const a of SESSIONS) for (const b of SESSIONS)
    if (a !== b && a.speaker && a.speaker === b.speaker && a.day === b.day)
      assert.ok(a.end <= b.start || b.end <= a.start, `${a.title} clashes with ${b.title}`);
});

test('Friday at 2:15 pm shows what is on now and next', () => {
  const craft = trackAt('craft', { day: 0, minute: 855 });
  assert.equal(craft.on?.title, 'Paper stocks in humid weather');
  assert.equal(craft.next?.title, 'Pricing print work');
  assert.equal(trackAt('everyone', { day: 0, minute: 855 }).next?.title, 'Who owns the design system?');
});

test('a session ends on its last minute and breaks have nothing on', () => {
  assert.equal(trackAt('craft', { day: 0, minute: 859 }).on?.title, 'Paper stocks in humid weather');
  assert.equal(trackAt('craft', { day: 0, minute: 860 }).on, undefined);
  assert.equal(trackAt('code', { day: 1, minute: 1050 }).next, undefined);
});

test('saved sessions that have ended are passed over', () => {
  assert.equal(nextSaved(['cutting-letters-for-jeepneys', 'pricing-print-work'], { day: 0, minute: 855 })?.slug, 'pricing-print-work');
  assert.equal(nextSaved(['cutting-letters-for-jeepneys'], { day: 0, minute: 855 }), undefined);
});

test('Manila time decides the conference day', () => {
  assert.deepEqual(momentIn(new Date('2027-05-14T06:15:00Z')), { day: 0, minute: 855 });
  assert.deepEqual(momentIn(new Date('2027-05-14T17:00:00Z')), { day: 1, minute: 60 });
  assert.equal(momentIn(new Date('2027-05-13T15:59:00Z')), null);
});

test('times read the way people say them', () => {
  assert.deepEqual([clock(570), clock(735), clock(780, false), minutesLabel(65), minutesLabel(1)], ['9:30\u00a0am', '12:15\u00a0pm', '1:00', '1 hour and 5 minutes', '1 minute']);
});

test('a room change shows until its session ends, on its own day', () => {
  const changes = [{ slug: 'signs-people-can-follow', room: 'Plum Hall', why: 'which has more seats' }];
  const says = (day: 0 | 1, minute: number) => board({ day, minute }, changes, {}).includes('has moved from the Blue Room to the Plum Hall');
  assert.deepEqual([says(0, 855), says(0, 974), says(0, 975), says(1, 600)], [true, true, false, false]);
  assert.match(savedStrip(['signs-people-can-follow'], { day: 0, minute: 855 }, changes), /3:45\u00a0pm in the Plum Hall/);
});
