/**
 * "In other people's words" on the Impact stories page: a photo, explained by someone else.
 * These four are examples, and the page says so. To use a real one, ask the person first, put their words and name here, and delete `sample`.
 */
export type Voice = { image: string; alt: string; words: string; who: string; role: string; sample?: boolean };
export const VOICES: Voice[] = [
  { image: 'etcpc2', alt: 'Three contestants at one computer during ETCPC 2026', words: 'One keyboard, three people, and nobody talking over each other. You learn that in practice sessions, long before the contest.', who: 'Name to add', role: 'Contest coach', sample: true },
  { image: 'session', alt: 'Students with laptops around long tables at night', words: 'I came to ask one question and stayed until they locked the building. Someone always had time to sit down and look at my code.', who: 'Name to add', role: 'First-year student', sample: true },
  { image: 'cyber-night', alt: 'Members solving challenges side by side during CTF Night', words: 'They were stuck on the same challenge for two hours and would not let anyone tell them the answer.', who: 'Name to add', role: 'Visiting security engineer', sample: true },
  { image: 'cbd-seminar', alt: 'A full room of students listening to a seminar', words: 'I expected polite silence. I got forty minutes of questions, and three students who followed me to the gate with more.', who: 'Name to add', role: 'Guest speaker', sample: true },
];
