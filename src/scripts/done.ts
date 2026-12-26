import { kept, lines, peso } from './order.ts';

const order = kept();
if (order) {
  const find = (q: string) => document.querySelector<HTMLElement>(q)!;
  find('h1').textContent = `See you on 14 May, ${order.name.split(/\s+/)[0]}`;
  find('.email').textContent = order.email;
  find('.receipt h2').textContent = `Order ${order.number}`;
  find('.receipt ul').replaceChildren(...lines(order.counts).map((l) => Object.assign(document.createElement('li'), { textContent: `${l.text}, ${peso(l.amount)}` })));
  find('.none').hidden = true;
  find('.done').hidden = false;
}
