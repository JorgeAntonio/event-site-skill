/* Facts shown in the "event" bento, the judging criteria and the results. */

export const facts = {
  date: { day: 14, month: 'June', weekday: 'Saturday, 2026' },
  hours: { value: 4, unit: 'hours', from: '3:00 pm', to: '7:00 pm' },
  fee: { prefix: '$', value: 20, label: 'Entry' },
  mode: { lines: ['Solo', 'or in a team'], note: 'Free topic.' },
  prize: { value: 1, unit: ' month', title: 'Your prize here', note: 'Chosen by the winner.' },
};

export const criteria = [
  { name: 'Frontend & UX', text: 'An attractive, intuitive interface that adapts to different devices.' },
  { name: 'Full stack', text: 'A working integration between frontend and backend.' },
  { name: 'Database', text: 'Data handling, authentication and security where it applies.' },
  { name: 'APIs', text: 'Connection to external services or real sources of information.' },
  { name: 'Artificial intelligence', text: 'An AI feature that adds value, and AI tools used while building.' },
  { name: 'Quality', text: 'Error handling, good practices and testing.' },
  { name: 'Deployment', text: 'A GitHub repository and an app published on the internet.' },
  { name: 'Presentation', text: 'A demo of the project, the problem it solves and the technology used.' },
];

/* `project` is the id of the winning project (the name of its JSON file in src/content/projects).
   With `winner: null` the site shows a placeholder to fill in later.
   The detail page (/winner) reads its content from data/winner.ts. */
export const results: {
  winner: null | { project: string; detail: string };
  mentions: { title: string; who: string }[];
} = {
  winner: {
    project: 'sample-one',
    detail: 'One sentence about why this project won.',
  },
  mentions: [
    { title: 'Best UI/UX', who: 'Sample Two' },
    { title: 'Best use of AI', who: 'Sample Three' },
    { title: 'Best presentation', who: 'Sample Four' },
  ],
};
