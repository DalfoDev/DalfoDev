import { mulberry32 } from './theme.mjs';
export function mockGithub() {
  const rnd = mulberry32(7), days = {}, now = new Date();
  for (let i = 0; i < 400; i++) {
    const d = new Date(now.getTime() - i * 864e5).toISOString().slice(0, 10);
    const r = rnd();
    days[d] = r < 0.55 ? 0 : Math.floor(Math.pow(rnd(), 2.2) * 40) + 1;
  }
  return {
    login: 'georgekobaidze', createdAt: '2016-12-01T00:00:00Z', followers: 81, stars: 69, forks: 19,
    prTotal: 159, prMerged: 154, prExternalMerged: 97, externalRepos: 37, allTotal: 1755, yearTotal: 1115,
    year: now.getUTCFullYear(), currentStreak: 1, longestStreak: 24, days, syncedAt: now.toISOString().slice(0, 10),
    langs: [['TypeScript', 41], ['JavaScript', 19], ['Python', 14], ['C#', 10], ['CSS', 7], ['Go', 4], ['Rust', 3]].map(([name, count]) => ({ name, count })),
  };
}
