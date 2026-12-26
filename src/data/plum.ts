export type Track = 'craft' | 'code' | 'everyone';
export type Day = 0 | 1;

export interface Session {
  slug: string;
  day: Day;
  /** Minutes after midnight, Manila time. */
  start: number;
  end: number;
  track: Track;
  title: string;
  by: string;
  speaker?: SpeakerId;
  about: string;
}

export const DAYS = [
  { name: 'Friday', short: '14 May', long: 'Friday 14 May', date: '2027-05-14' },
  { name: 'Saturday', short: '15 May', long: 'Saturday 15 May', date: '2027-05-15' },
] as const;

export const TRACKS: Record<Track, { name: string; room: string }> = {
  craft: { name: 'Craft', room: 'Blue Room' },
  code: { name: 'Code', room: 'Coral Room' },
  everyone: { name: 'Everyone', room: 'Plum Hall' },
};

export const SPEAKERS = {
  tala: { name: 'Tala Evangelista', bio: 'Tala Evangelista draws letters in Quezon City and teaches baybayin to sign painters and type students.' },
  paolo: { name: 'Paolo Dimaandal', bio: 'Paolo Dimaandal cuts and paints letters for jeepneys, shopfronts and markets around Manila.' },
  suda: { name: 'Suda Charoen', bio: 'Suda Charoen runs a small risograph press in Bangkok and mixes most of its inks by hand.' },
  mika: { name: 'Mika Ilustre', bio: 'Mika Ilustre is a designer in Iloilo who works with weavers and paper makers.' },
  ines: { name: 'Ines Maranan', bio: 'Ines Maranan prints and binds short runs in Batangas, mostly for artists and small food makers.' },
  nok: { name: 'Nok Srisai', bio: 'Nok Srisai plans signs for hospitals and stations in Chiang Mai and teaches screen printing at weekends.' },
  linh: { name: 'Linh Dao', bio: 'Linh Dao is a front-end developer in Hanoi who builds reading sites for slow connections.' },
  arif: { name: 'Arif Wibisana', bio: 'Arif Wibisana looks after the design system of a payments team in Jakarta.' },
  aisyah: { name: 'Aisyah Kamil', bio: 'Aisyah Kamil is a researcher in Kuala Lumpur who tests public services with the people who depend on them.' },
  rafael: { name: 'Rafael Quiambao', bio: 'Rafael Quiambao writes code that draws, and makes posters and interfaces with it in Cebu.' },
  bagus: { name: 'Bagus Hartono', bio: 'Bagus Hartono builds maps and field tools in Yogyakarta for teams who often work without a signal.' },
} as const;
export type SpeakerId = keyof typeof SPEAKERS;

const at = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return (h < 9 ? h + 12 : h) * 60 + m;
};
export const slugify = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Row = [time: string, track: Track, title: string, who: SpeakerId | string, about: string, minutes?: number];
const friday: Row[] = [
  ['9:30', 'everyone', 'Opening: two inks, one sheet', 'tala', 'Tala prints the first sheet of the conference in front of everyone, one colour at a time, and explains how the two days fit together.', 45],
  ['10:30', 'craft', 'Cutting letters for jeepneys', 'paolo', 'Paolo cuts a full name plate by hand, from the pencil line to the last edge, and shows how a letter has to change when it is read from the side of a moving road.'],
  ['10:30', 'code', 'Type for slow phones', 'linh', 'Many people read on phones that take a moment to load anything. Linh shows how to pick, trim and serve type so that words appear first and still look like yours.'],
  ['11:05', 'craft', 'Mixing ink by eye', 'suda', 'Suda matches three colours from the audience with four base inks and a palette knife, then checks how close they came once the ink has dried.'],
  ['11:05', 'code', 'Design tokens without the meeting', 'arif', 'Shared colours and spacing are useful only when people can change them. Arif walks through a small setup that lets designers and developers agree without booking a room.'],
  ['11:40', 'craft', 'Binding a zine in ten minutes', 'ines', 'Bring eight loose pages, or take a set at the door. Ines teaches a stitch that needs one needle and holds for years.'],
  ['11:40', 'code', 'Maps that work offline', 'bagus', 'Bagus built maps for survey teams who lose their signal every day. He shows what to store on the phone, what to leave out and how to tell people which parts are old.'],
  ['12:15', 'everyone', 'Lunch and open critique', 'Bring something unfinished', 'Food is served in the hall, and there is a long wall for work in progress. Pin something up and people will tell you what they see.', 45],
  ['1:15', 'craft', 'Drawing baybayin for screens', 'tala', 'Baybayin was made for a blade on bamboo. Tala looks at what its strokes need when they become pixels, and at which old habits are worth keeping.'],
  ['1:15', 'code', 'Testing with one real user', 'aisyah', 'One careful hour with one person can change a project. Aisyah runs a short test live and explains what she can and cannot learn from it.'],
  ['1:50', 'craft', 'Paper stocks in humid weather', 'mika', 'Paper drinks the air in Manila. Mika compares eight stocks that spent a rainy month on a shelf, and shows which ones stayed flat enough to print.'],
  ['1:50', 'code', 'Colour on cheap screens', 'linh', 'The colour you chose is not the colour most people see. Linh compares low-cost phones side by side and shares a palette test that takes five minutes.'],
  ['2:25', 'craft', 'Pricing print work', 'paolo', 'Paolo opens the books on three real kinds of job, from a single sign to a run of menus, and explains how he decides what each one should cost.'],
  ['2:25', 'code', 'Shipping a site in a weekend', 'arif', 'Arif plans, builds and publishes a small site in two days. This is the list of things he leaves out, and the few he never does.'],
  ['3:00', 'everyone', 'Who owns the design system?', 'Arif Wibisana and Mika Ilustre', 'A designer who works with weavers and a designer who works with software compare who gets to change a shared pattern, and what happens when nobody does.', 35],
  ['3:45', 'craft', 'Signs people can follow', 'nok', 'Nok takes the signs of a busy hospital apart and puts them back in a better order, using arrows, colour and far fewer words.'],
  ['3:45', 'code', 'Accessible forms in Filipino', 'aisyah', 'Labels, hints and error messages often break when they are translated. Aisyah shows forms in Filipino that read clearly, on screen and through a screen reader.'],
  ['4:20', 'craft', 'Risograph for beginners', 'suda', 'Suda prepares two colour layers, prints them in the room and hands out the results, including the crooked ones.'],
  ['4:20', 'code', 'Generative posters', 'rafael', 'Rafael writes one short program that makes a different poster for every person in the room, and explains where he lets chance in.'],
  ['5:00', 'everyone', 'Closing: work that overlaps', 'All of Friday’s speakers', 'Friday’s speakers each bring back one thing they learned from the other track.', 30],
];
const saturday: Row[] = [
  ['9:30', 'everyone', 'Warm-up: draw before you talk', 'tala', 'Forty minutes of drawing with a stranger, with a thick pen and no talking until the end.', 40],
  ['10:20', 'craft', 'Letterpress on a small budget', 'ines', 'Ines built a working press corner with second-hand type and a table-top press. She lists what she paid for, what she borrowed and what she would skip.'],
  ['10:20', 'code', 'Layouts for long Filipino words', 'rafael', 'Filipino words grow at both ends. Rafael shows buttons, menus and headlines that stay whole when the text doubles in length.'],
  ['10:55', 'craft', 'Weaving patterns as grids', 'mika', 'A loom is a grid that people have worked with for centuries. Mika reads three woven patterns line by line and turns one into a page layout.'],
  ['10:55', 'code', 'Small sites for small shops', 'linh', 'A shop needs its hours, its prices and a way to be found. Linh builds a one-page site that a shop owner can update from a phone.'],
  ['11:30', 'craft', 'Repairing old shop signs', 'paolo', 'Paolo restores painted signs without making them look new. He shows how to find the first layer, and when to leave a crack alone.'],
  ['11:30', 'code', 'Designing for old phones', 'bagus', 'Bagus keeps a drawer of phones that are eight years old. He opens popular sites on them and fixes one during the session.'],
  ['12:10', 'everyone', 'Lunch and portfolio table', 'Open to every ticket', 'Studios sit at the long table during lunch. Bring your work on paper or on a screen, and stay for as long as the conversation is useful.', 50],
  ['1:15', 'craft', 'Choosing paper you can recycle', 'suda', 'Some coatings and inks make paper hard to recycle. Suda sorts a table of samples and gives a short list of questions to ask a paper supplier.'],
  ['1:15', 'code', 'Motion people can turn off', 'rafael', 'Movement can explain a page or make someone feel ill. Rafael shows how to respect the setting on a phone and still leave a design that feels complete.'],
  ['1:50', 'craft', 'Posters for a noisy street', 'tala', 'Tala photographs posters on one street in Quiapo and asks which of them you can read in three seconds, and why.'],
  ['1:50', 'code', 'Naming things in two languages', 'aisyah', 'A menu that is clear in English can be odd in Malay or Filipino. Aisyah shares a simple way to choose names with the people who will use them.'],
  ['2:25', 'craft', 'Teaching a screen print class', 'nok', 'Nok has taught screen printing to two hundred beginners. This is the class plan, with the mistakes that everyone makes and how to use them.'],
  ['2:25', 'code', 'Fonts that load in a second', 'linh', 'Linh takes one heavy font file and makes it smaller, step by step, until it arrives before the reader notices.'],
  ['3:00', 'craft', 'Packaging for market stalls', 'ines', 'A label has to survive ice, sun and a thumb. Ines shows packaging for four market stalls, and what came back after the first week.'],
  ['3:00', 'code', 'Handing files to a printer', 'bagus', 'Bagus exports print files straight from the browser, then goes through the checks that a print shop will make before it accepts them.'],
  ['3:35', 'everyone', 'What students want from studios', 'Six students and Rafael Quiambao', 'Six students ask the questions this time. Rafael keeps the answers short and the studios honest.', 40],
  ['4:25', 'craft', 'Keeping a sketchbook going', 'mika', 'Mika has filled a sketchbook every two months since school. The method is smaller than you would expect, and you will start one before you leave.'],
  ['4:25', 'code', 'Writing useful error messages', 'arif', 'Arif rewrites ten error messages with the room so that each one says what happened and what to do next.'],
  ['5:00', 'everyone', 'Closing: print the poster together', 'Everyone who is still here', 'Everyone adds one mark to the final poster, and every person takes a copy home.', 30],
];

export const SESSIONS: Session[] = [friday, saturday].flatMap((rows, day) =>
  rows.map(([time, track, title, who, about, minutes = 30]) => {
    const known = who in SPEAKERS ? (who as SpeakerId) : undefined;
    return {
      slug: slugify(title), day: day as Day, start: at(time), end: at(time) + minutes, track, title,
      by: known ? SPEAKERS[known].name : who, about, ...(known && { speaker: known }),
    };
  }),
);

export const TICKETS = [
  { id: 'student', name: 'Student', price: 1500, people: 1, lines: ['Both days, every session.', 'Bring a school ID.'], one: 'student ticket', many: 'student tickets', buy: 'Buy student' },
  { id: 'regular', name: 'Regular', price: 4500, people: 1, lines: ['Both days, lunch', 'and the recordings.'], one: 'regular ticket', many: 'regular tickets', buy: 'Buy regular' },
  { id: 'studio', name: 'Studio pack of five', price: 20000, people: 5, lines: ['Five regular tickets', 'on one invoice.'], one: 'studio pack of five', many: 'studio packs of five', buy: 'Buy studio pack' },
] as const;

/** "2:15" or "2:15 pm" from minutes after midnight. The space never breaks across lines. */
export const clock = (minutes: number, suffix = true) => {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')}${suffix ? (h < 12 ? '\u00a0am' : '\u00a0pm') : ''}`;
};
export const peso = (n: number) => `₱${n.toLocaleString('en-US')}`;
export const minutesLabel = (n: number) => {
  const h = Math.floor(n / 60), m = n % 60;
  const part = (v: number, w: string) => (v ? [`${v} ${w}${v === 1 ? '' : 's'}`] : []);
  return [...part(h, 'hour'), ...part(m, 'minute')].join(' and ');
};

export interface Moment { day: Day; minute: number }
/** What one track is doing: the session that is on, if any, and the one after it that day. */
export const trackAt = (track: Track, { day, minute }: Moment) => {
  const own = SESSIONS.filter((s) => s.day === day && s.track === track);
  return { on: own.find((s) => s.start <= minute && minute < s.end), next: own.find((s) => s.start > minute) };
};
export const nextSaved = (saved: string[], { day, minute }: Moment) =>
  SESSIONS.find((s) => saved.includes(s.slug) && s.day === day && s.end > minute);

/** The conference day and minute in Manila, or null when it is not a conference day. */
export const momentIn = (now: Date): Moment | null => {
  const manila = new Date(now.getTime() + 8 * 3600_000).toISOString();
  const day = DAYS.findIndex((d) => d.date === manila.slice(0, 10));
  return day < 0 ? null : { day: day as Day, minute: Number(manila.slice(11, 13)) * 60 + Number(manila.slice(14, 16)) };
};
