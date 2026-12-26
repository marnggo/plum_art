const picks = document.querySelectorAll<HTMLButtonElement>('[data-pick]');
for (const b of picks)
  b.addEventListener('click', () => {
    for (const p of picks) p.setAttribute('aria-pressed', String(p === b));
    for (const v of document.querySelectorAll<HTMLElement>('.venn')) v.hidden = v.dataset.day !== b.dataset.pick;
  });

// The movement library is only fetched when the person has not asked for less motion.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) import('./motion.ts').then((m) => m.start());
