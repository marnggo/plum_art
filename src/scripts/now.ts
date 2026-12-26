import { to } from '../data/base.ts';
import { board, savedStrip, type Change, type Faces } from '../data/board.ts';
import { DAYS, clock, momentIn, type Moment } from '../data/plum.ts';
import { saved } from './saved.ts';

const OPEN = 9 * 60, SPAN = 510;
const STORE = 'plum:live';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const main = document.querySelector('main')!;
const faces = JSON.parse(main.dataset.faces!) as Faces;
const slider = el<HTMLInputElement>('time');

interface Live { changes: Change[]; at?: number }
const stored = (): Live | null => { try { return JSON.parse(localStorage.getItem(STORE) ?? 'null'); } catch { return null; } };
let live: Live = stored() ?? { changes: JSON.parse(main.dataset.changes!) };
let chosen: Moment | null = null;
let last = '';

const fromSlider = (): Moment => {
  const v = Number(slider.value);
  return v < SPAN ? { day: 0, minute: OPEN + v } : { day: 1, minute: OPEN + v - SPAN };
};
const sample: Moment = { day: 0, minute: 14 * 60 + 15 };
const moment = () => chosen ?? momentIn(new Date()) ?? sample;
const set = (id: string, html: string) => { if (el(id).innerHTML !== html) el(id).innerHTML = html; };

const draw = () => {
  const m = moment();
  const today = momentIn(new Date());
  const value = m.day * SPAN + Math.min(SPAN, Math.max(0, m.minute - OPEN));
  if (!chosen) slider.value = String(value);
  // The plum is 60 pixels wide, so its middle travels a little less than the full bar.
  const part = value / (2 * SPAN);
  slider.style.setProperty('--done', `calc(${(part * 100).toFixed(2)}% + ${(30 - 60 * part).toFixed(1)}px)`);
  slider.setAttribute('aria-valuetext', `${DAYS[m.day].name}, ${clock(m.minute)}`);
  el('clock').textContent = clock(m.minute);
  document.querySelector('.date')!.textContent = DAYS[m.day].long;
  el('status').textContent = today
    ? chosen ? 'You are looking at another time.' : 'The page is up to date and keeps working without Wi-Fi.'
    : new Date().toISOString() < DAYS[0].date ? 'Plum starts on 14 May 2027, so this page is showing a sample time.' : 'Plum has finished. You can still look back over both days.';
  el('back').hidden = !(today && chosen);
  const list = saved();
  const key = JSON.stringify([m, live.changes, list]);
  if (key === last) return;
  last = key;
  set('board', board(m, live.changes, faces));
  set('saved', savedStrip(list, m, live.changes));
};

const offline = (off: boolean) => {
  const when = live.at && new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).format(live.at);
  el('offline').querySelector('span')!.textContent = when ? `Room changes were last checked on ${when}, Manila time.` : 'Room changes will be checked when you reconnect.';
  el('offline').hidden = !off;
};

const isLive = (x: unknown): x is Live => Array.isArray((x as Live | null)?.changes) && (x as Live).changes.every((c) => /^[a-z0-9-]+$/.test(c.slug) && /^[\w ,.’-]+$/.test(c.room) && /^[\w ,.’-]+$/.test(c.why));
const refresh = async () => {
  try {
    const response = await fetch(to('/live.json'), { cache: 'no-store' });
    const data: unknown = await response.json();
    if (!response.ok || !isLive(data)) throw new Error('live.json could not be read');
    live = { changes: data.changes, at: Date.now() };
    try { localStorage.setItem(STORE, JSON.stringify(live)); } catch { /* The page still works for this visit. */ }
    offline(false);
  } catch { offline(true); }
  draw();
};

slider.addEventListener('input', () => { chosen = fromSlider(); draw(); });
el('back').addEventListener('click', () => { chosen = null; draw(); slider.focus(); });
document.addEventListener('plum:saved', draw);
addEventListener('online', refresh);
addEventListener('offline', () => offline(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(draw, 10_000);
setInterval(refresh, 60_000);
draw();
refresh();

// Portraits are fetched ahead, so every time on the slider still has its picture without a connection.
navigator.serviceWorker?.ready.then(() => Object.values(faces).forEach((src) => src && fetch(src)));
