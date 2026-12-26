const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');

/** A link from the site's root, wherever the site is hosted: /schedule/ becomes /plum_art/schedule/ on GitHub Pages. */
export const to = (path: string) => base + path;
