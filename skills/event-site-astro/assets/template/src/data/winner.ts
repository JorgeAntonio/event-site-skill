/* Content of the winner page (/winner). Replace it with the real project. */

export const intro = 'One or two sentences that explain what the winning project is and who it is for.';

export const prize = 'Your prize here';
export const challenge = 'Free topic, 4 hours';

export const features = [
  { title: 'First feature', text: 'What it does and why it matters.' },
  { title: 'Second feature', text: 'What it does and why it matters.' },
  { title: 'Third feature', text: 'What it does and why it matters.' },
  { title: 'Fourth feature', text: 'What it does and why it matters.' },
];

export const stack = [
  { area: 'Frontend', items: ['HTML', 'CSS', 'JavaScript'] },
  { area: 'Backend', items: ['Node.js'] },
  { area: 'Artificial intelligence', items: ['A language model'] },
  { area: 'Data', items: ['PostgreSQL'] },
  { area: 'Deployment', items: ['Vercel', 'GitHub'] },
];

/** Optional "under the hood" flow; leave the array empty to hide the section */
export const flow: { step: string; text: string }[] = [
  { step: 'Browser', text: 'The visitor asks something.' },
  { step: '/api/ask', text: 'A server function receives the request and keeps the secret key.' },
  { step: 'Model', text: 'The answer travels back to the screen.' },
];
