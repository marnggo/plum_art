import { TICKETS, peso } from '../data/plum.ts';

export interface Order { number: string; name: string; email: string; counts: Record<string, number> }
const KEY = 'plum:order';

export const lines = (counts: Record<string, number>) => TICKETS.flatMap((t) => {
  const n = counts[t.id] ?? 0;
  return n > 0 ? [{ text: `${n} ${n === 1 ? t.one : t.many}`, amount: n * t.price }] : [];
});
export const total = (counts: Record<string, number>) => lines(counts).reduce((sum, l) => sum + l.amount, 0);

// The order stays in this tab and is never sent anywhere.
export const keep = (order: Order) => sessionStorage.setItem(KEY, JSON.stringify(order));
export const kept = (): Order | null => {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); } catch { return null; }
};
export { peso };
