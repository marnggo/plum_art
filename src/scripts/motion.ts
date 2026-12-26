import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const all = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width };
};

export const start = async () => {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  await document.fonts.ready;

  if (matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ anchors: true, lerp: 0.12, prevent: () => !!document.querySelector('dialog[open]') });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  inkApart();
  fall();
  roll();
  squareUp();
  drop();
  register();
};

/* The name is two inks. They part as the poster leaves, and the plum between them goes. */
const inkApart = () => {
  const word = document.querySelector<HTMLElement>('.ink-word')!;
  gsap.set('.plate', { visibility: 'visible' });
  gsap.set(word, { color: 'transparent' });
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: 0.4 }, defaults: { ease: 'none' } })
    .to('.plate.blue', { xPercent: -5, yPercent: -5 }, 0)
    .to('.plate.coral', { xPercent: 6, yPercent: 7 }, 0);
};

/* The fruit in the poster is the same fruit that lands in the boxes: each landed plum starts
   from its place on the tree, so the picture never changes hands. */
const fall = () => {
  const cells = all('.cell');
  const from = (landed: HTMLElement) => document.querySelector<HTMLElement>(`.tree .${landed.dataset.kind}`)!;
  gsap.set('.tree', { visibility: 'hidden' });
  cells.forEach((cell, i) => {
    const landed = cell.querySelector<HTMLElement>('.landed')!;
    const [body, shadow, box] = ['.body', '.shadow', '.box'].map((q) => cell.querySelector<HTMLElement>(q)!) as [HTMLElement, HTMLElement, HTMLElement];
    const away = () => {
      const a = middle(from(landed)), b = middle(landed);
      return { x: a.x - b.x, y: a.y - b.y, scale: a.w / b.w, w: a.w, own: b.w };
    };
    const spin = [360, -360, 360][i]!;
    const tilt = [-7, 5, -6][i]!;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { start: 0, endTrigger: landed, end: 'center 58%', scrub: 0.5, invalidateOnRefresh: true },
    });
    tl.fromTo(body, { x: () => away().x, y: () => away().y, scale: () => away().scale, rotation: 0 }, { x: 0, y: 0, scale: 1, rotation: spin, duration: 1 }, 0)
      // The shadow falls further from the fruit in the middle of the drop, then meets it on the box.
      .fromTo(shadow, { x: () => away().x - away().w * 0.194 + away().own * 0.13, y: () => away().y + away().w * 0.2, scale: () => away().scale, rotation: 0 },
        { x: 0, scale: 1, rotation: spin, duration: 1 }, 0)
      .to(shadow, { y: () => away().y / 2 + away().w * 0.75, duration: 0.5 }, 0)
      .to(shadow, { y: 0, duration: 0.5 }, 0.5)
      .fromTo(box, { rotation: tilt, y: 0 }, { rotation: 0, duration: 0.3 }, 0.7)
      .to(box, { y: 12, duration: 0.05 }, 0.97)
      .to(box, { y: 0, duration: 0.09 }, 1.02);
  });
};

/* Two boxes round off into circles and overlap. The shared sessions appear once there is an overlap. */
const roll = () => {
  for (const venn of all('.venn')) {
    const [blue, coral, both] = ['.blue', '.coral', '.both'].map((q) => venn.querySelector(q)!) as [Element, Element, Element];
    const phone = matchMedia('(max-width: 699px)').matches;
    const apart = phone ? { y: 90 } : { xPercent: 24 };
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.schedule', start: 'top 85%', end: phone ? 'top 5%' : 'top 12%', scrub: 0.4 } })
      .fromTo(blue, { borderRadius: '9%', ...(phone ? { y: -20 } : { xPercent: -24 }) }, { borderRadius: '50%', xPercent: 0, y: 0, duration: 1 }, 0)
      .fromTo(coral, { borderRadius: '9%', ...apart }, { borderRadius: '50%', xPercent: 0, y: 0, duration: 1 }, 0)
      .fromTo(both, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.88);
  }
};

/* The circles come back as the room signs and square up, and the other pieces grow into place, largest first. */
const squareUp = () => {
  gsap.fromTo('.sign.blue, .sign.coral', { borderRadius: '50%', scale: 0.72, rotation: (i) => (i ? 40 : -40) }, {
    borderRadius: () => getComputedStyle(document.querySelector('.linh')!).borderTopLeftRadius, scale: 1, rotation: 0, ease: 'none', clearProps: 'all',
    scrollTrigger: { trigger: '.bento', start: 'top 95%', end: 'top 35%', scrub: 0.4 },
  });
  const pieces = all('.bento > :not(.sign.blue):not(.sign.coral)').sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight);
  for (const [i, piece] of pieces.entries())
    gsap.from(piece, { scale: 0.86, duration: 0.6, delay: Math.min(i, 3) * 0.06, ease: 'back.out(1.7)', clearProps: 'scale,transform', scrollTrigger: { trigger: piece, start: 'top 92%', once: true } });
};

/* A plum lands on the stall for each ticket. Prices and buttons never move. */
const drop = () => {
  for (const ticket of all('.ticket'))
    gsap.from(ticket.querySelector('img'), { y: -90, rotation: -14, duration: 0.9, ease: 'bounce.out', scrollTrigger: { trigger: ticket, start: 'top 72%', once: true } });
};

/* The street arrives as two loose prints and comes into register. */
const register = () => {
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.venue', start: 'top 95%', end: 'center 60%', scrub: 0.4 } })
    .from('.plate-blue', { xPercent: -3.5, yPercent: -2.5 }, 0)
    .from('.plate-coral', { xPercent: 3.5, yPercent: 2.5 }, 0);
};
