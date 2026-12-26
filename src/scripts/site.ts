import { to } from '../data/base.ts';
import { paint, toggleSaved } from './saved.ts';

paint();
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-save]');
  if (b) toggleSaved(b.dataset.save!);
});

const menu = document.querySelector<HTMLDialogElement>('.menu');
document.querySelector('.menu-open')?.addEventListener('click', () => menu?.showModal());
menu?.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) menu.close(); });

if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(to('/sw.js')));
