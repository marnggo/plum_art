import { to } from './base.ts';
import { DAYS, SESSIONS, TRACKS, clock, minutesLabel, nextSaved, trackAt, type Moment, type Session } from './plum.ts';

export interface Change { slug: string; room: string; why: string }
export type Faces = Partial<Record<string, string>>;

const roomOf = (s: Session, changes: Change[]) => changes.find((c) => c.slug === s.slug)?.room ?? TRACKS[s.track].room;
const link = (s: Session) => `<a href="${to(`/sessions/${s.slug}/`)}">${s.title}</a>`;
const span = (n: number) => (n < 100 ? [String(n), 'min'] : [String(Math.round(n / 60)), 'hours']);

const ring = (minutes: number, whole: number, word: string) => {
  const [n, unit] = span(minutes);
  const part = Math.min(1, minutes / whole);
  return `<div class="ring"><svg viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="47"/><circle class="left" cx="52" cy="52" r="47" pathLength="100" stroke-dasharray="${(part * 100).toFixed(1)} 100"/></svg><p><b>${n}</b> ${unit}${word}</p></div>`;
};

const trackCard = (track: 'craft' | 'code', moment: Moment, changes: Change[], faces: Faces) => {
  const { on, next } = trackAt(track, moment);
  const { name } = TRACKS[track];
  const tone = track === 'craft' ? 'on-blue' : 'on-coral';
  const s = on ?? next;
  if (!s) return `<article class="card ${tone} over"><p class="where">${name}</p><h2>${name} has finished for ${DAYS[moment.day].name}</h2></article>`;
  const face = s.speaker && faces[s.speaker];
  const time = on ? ring(s.end - moment.minute, s.end - s.start, ' left') : ring(s.start - moment.minute, 60, '');
  const after = on && next ? `<p class="then">Next at ${clock(next.start, false)}<b>${link(next)}</b></p>` : '';
  return `<article class="card track ${tone}${face ? ' has-face' : ''}">${face ? `<img src="${face}" alt="" width="600" height="750">` : ''}
    <div><p class="where">${name} ${on ? 'now' : 'next'}, ${roomOf(s, changes)}</p><h2>${link(s)}</h2><p class="who">${s.by}, ${on ? `until ${clock(s.end, false)}` : `from ${clock(s.start, false)}`}</p>${time}${after}</div></article>`;
};

const hallCard = (moment: Moment) => {
  const { on, next } = trackAt('everyone', moment);
  if (on) return `<article class="card hall wide on-plum"><div><p class="where">Everyone now, Plum Hall</p><h2>${link(on)}</h2><p class="who">${on.by}, until ${clock(on.end, false)}</p></div>${ring(on.end - moment.minute, on.end - on.start, ' left')}</article>`;
  if (next) return `<article class="card hall on-plum"><p class="where">${clock(next.start)}, everyone in the Plum Hall</p><h2>${link(next)}</h2></article>`;
  const tomorrow = moment.day === 0 && SESSIONS.find((s) => s.day === 1);
  return `<article class="card hall on-plum"><p class="where">${tomorrow ? `Tomorrow at ${clock(tomorrow.start)}` : 'That was Plum'}</p><h2>${tomorrow ? link(tomorrow) : 'Thank you for coming'}</h2></article>`;
};

const changeCard = (moment: Moment, changes: Change[]) => {
  const found = changes.flatMap((c) => {
    const s = SESSIONS.find((o) => o.slug === c.slug && o.day === moment.day && o.end > moment.minute);
    return s ? [{ s, c }] : [];
  });
  if (!found.length) return '<article class="card change on-paper"><p class="where">Room changes</p><p class="big">No sessions still to come have changed rooms.</p></article>';
  return `<article class="card change on-paper"><p class="where">Room change</p>${found.map(({ s, c }) => `<h2>${link(s)}</h2><p>The ${clock(s.start)} session has moved from the ${TRACKS[s.track].room} to the ${c.room}, ${c.why}.</p>`).join('')}</article>`;
};

/** The cards for one moment. The build and the browser both use it, so they cannot disagree. */
export const board = (moment: Moment, changes: Change[], faces: Faces) => {
  const cards = [trackCard('craft', moment, changes, faces), trackCard('code', moment, changes, faces)];
  const hall = hallCard(moment);
  return [...(trackAt('everyone', moment).on ? [hall, ...cards] : [...cards, hall]), changeCard(moment, changes)].join('');
};

export const savedStrip = (saved: string[], moment: Moment, changes: Change[]) => {
  const button = (text: string, href: string) => `<a class="btn ink" href="${href}">${text}</a>`;
  if (!saved.length) return `<div><h2>Nothing saved yet</h2><p>Save sessions in the schedule, and the next one will wait here.</p></div>${button('Choose sessions', to('/schedule/'))}`;
  const s = nextSaved(saved, moment);
  const see = button(`See ${saved.length} saved`, to('/schedule/?show=saved'));
  if (!s) return `<div><h2>No more saved sessions on ${DAYS[moment.day].name}</h2><p>You can still walk into anything below.</p></div>${see}`;
  const wait = s.start - moment.minute;
  return `<div><p>${wait > 0 ? `Your next saved session starts in ${minutesLabel(wait)}` : 'A session you saved is on now'}</p><h2>${link(s)}, ${clock(s.start)} in the ${roomOf(s, changes)}</h2></div>${see}`;
};
