const KEY = 'plum:saved';

export const saved = (): string[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  } catch { return []; }
};

export const toggleSaved = (slug: string) => {
  const list = saved();
  try { localStorage.setItem(KEY, JSON.stringify(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug])); }
  catch { /* Private windows can refuse storage; the button then simply stays as it was. */ }
  paint();
  document.dispatchEvent(new Event('plum:saved'));
};

export const paint = () => {
  const list = saved();
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-save]')) {
    const on = list.includes(b.dataset.save!);
    b.toggleAttribute('data-on', on);
    b.textContent = on ? 'Saved' : (b.dataset.label ?? 'Save');
    b.setAttribute('aria-label', on ? `Saved, ${b.dataset.title}. Remove it` : `${b.textContent}, ${b.dataset.title}`);
  }
};
