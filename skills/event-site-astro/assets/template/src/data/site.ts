/* Everything that identifies the event lives here. Change this file first. */
export const site = {
  /** <html lang>, Open Graph locale and the language of the interface strings */
  lang: 'en',
  locale: 'en_US',
  name: 'Demo Day 2026',
  organizer: 'Your Organization',
  /** shown in the footer and on the secondary pages */
  dateLabel: '14.06.2026',
  title: 'Demo Day 2026 · Your Organization',
  description: 'Projects, winners and participants of the Demo Day 2026 hackathon.',
  themeColor: '#F3F3EF',
  /** Open Graph image: put a 1200x630 file in public/ and set its path, or leave null */
  ogImage: null as null | { src: string; width: number; height: number; alt: string },
  /** top navigation: [anchor on the home page, label] */
  nav: [
    ['#index', 'Projects'],
    ['#event', 'The event'],
    ['#winners', 'Winners'],
    ['#gallery', 'Gallery'],
    ['#people', 'Participants'],
  ] as [string, string][],
  hero: {
    eyebrow: '1st edition · 14.06.2026',
    headline: ['Our first hackathon.', 'And we are just getting started.'],
    intro: ['Idea, code', 'and deploy in', 'four hours.'],
    /** index (0-based) of the line of `intro` rendered in the accent color */
    introAccent: 1,
  },
  footer: {
    kicker: 'Thanks for building with us',
    giant: 'demoday',
  },
};
