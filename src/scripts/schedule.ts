import { saved } from './saved.ts';

const main = document.querySelector('main')!;
const empty = document.querySelector<HTMLElement>('.empty')!;
const buttons = (key: string) => document.querySelectorAll<HTMLButtonElement>(`button[data-${key}]`);

const choose = (key: 'show' | 'day', value: string) => {
  main.dataset[key] = value;
  for (const b of buttons(key)) b.setAttribute('aria-pressed', String(b.dataset[key] === value));
  check();
};
const check = () => { empty.hidden = main.dataset.show !== 'saved' || saved().length > 0; };

for (const key of ['show', 'day'] as const) for (const b of buttons(key)) b.addEventListener('click', () => choose(key, b.dataset[key]!));
document.addEventListener('plum:saved', check);

const asked = new URLSearchParams(location.search).get('show');
if (asked && ['craft', 'code', 'saved'].includes(asked)) choose('show', asked);
