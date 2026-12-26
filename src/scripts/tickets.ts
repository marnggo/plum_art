import { to } from '../data/base.ts';
import { TICKETS } from '../data/plum.ts';
import { keep, lines, peso, total } from './order.ts';

const MAX = 10;
const form = document.querySelector<HTMLFormElement>('main form')!;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const amount = (value: string) => Math.min(MAX, Math.max(0, Math.trunc(Number(value)) || 0));
const counts = () => Object.fromEntries(TICKETS.map((t) => [t.id, amount(field(t.id).value)]));

const show = () => {
  const c = counts();
  for (const row of form.querySelectorAll<HTMLElement>('.kind')) row.toggleAttribute('data-chosen', c[row.dataset.kind!]! > 0);
  const items = lines(c).map((l) => {
    const li = document.createElement('li');
    for (const text of [l.text, peso(l.amount)]) li.append(Object.assign(document.createElement('span'), { textContent: text }));
    return li;
  });
  document.querySelector('#lines')!.replaceChildren(...(items.length ? items : [Object.assign(document.createElement('li'), { textContent: 'No tickets chosen yet' })]));
  const sum = document.querySelector('.total .price')!;
  sum.querySelector('.sr')!.textContent = peso(total(c));
  sum.querySelector('.n')!.textContent = total(c).toLocaleString('en-US');
  if (total(c)) explain('count', '');
};

const explain = (id: string, message: string) => {
  const p = document.querySelector<HTMLElement>(`#${id}-error`)!;
  p.textContent = message;
  p.hidden = !message;
  document.querySelector(`#${id}`)?.setAttribute('aria-invalid', String(Boolean(message)));
};

const asked = new URLSearchParams(location.search).get('ticket');
if (TICKETS.some((t) => t.id === asked)) for (const t of TICKETS) field(t.id).value = t.id === asked ? '1' : '0';
show();

form.addEventListener('click', (e) => {
  const step = (e.target as Element).closest<HTMLElement>('[data-step]');
  if (!step) return;
  const input = step.parentElement!.querySelector('input')!;
  input.value = String(amount(String(amount(input.value) + Number(step.dataset.step))));
  show();
});
form.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  if (input.closest('.count')) input.value = String(amount(input.value));
  show();
});

form.addEventListener('input', (e) => {
  const { id } = e.target as HTMLInputElement;
  if (id) explain(id, '');
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = field('name').value.trim(), email = field('email').value.trim();
  explain('count', total(counts()) ? '' : 'Choose at least one ticket, using the plus buttons above.');
  explain('name', name ? '' : 'Enter your name, as it should appear on the ticket.');
  explain('email', field('email').validity.valid && email ? '' : 'Enter an email address like ana@studio.example.');
  const wrong = !total(counts()) ? form.querySelector<HTMLElement>('.count [data-step="1"]') : !name ? field('name') : !email || !field('email').validity.valid ? field('email') : null;
  if (wrong) return wrong.focus();
  keep({ number: `PL-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`, name, email, counts: counts() });
  location.assign(to('/tickets/done/'));
});
