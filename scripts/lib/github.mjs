const API = 'https://api.github.com/graphql';

async function gql(query, variables, token) {
  const r = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-readme' },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors || j).slice(0, 400));
  return j.data;
}

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);

export async function fetchGithub(login, token) {
  if (!token) throw new Error('GH_TOKEN is not set');
  const now = new Date();
  const yearAgo = addDays(now, -365);

  // 1. profile-level numbers (+ language weights from commits, including OTHER people's repos)
  const base = await gql(`
    query($login:String!, $from:DateTime!, $to:DateTime!, $ext:String!) {
      user(login:$login) {
        createdAt
        followers { totalCount }
        pullRequests { totalCount }
        merged: pullRequests(states: MERGED) { totalCount }
        external: repositoriesContributedTo(first:1, includeUserRepositories:false,
          contributionTypes:[COMMIT, PULL_REQUEST, ISSUE, PULL_REQUEST_REVIEW]) { totalCount }
        last: contributionsCollection(from:$from, to:$to) {
          commitContributionsByRepository(maxRepositories: 100) {
            repository { nameWithOwner primaryLanguage { name } }
            contributions { totalCount }
          }
        }
      }
      extPrs: search(query:$ext, type: ISSUE, first:1) { issueCount }
    }`, {
    login, from: yearAgo.toISOString(), to: now.toISOString(),
    ext: `author:${login} is:pr is:merged -user:${login}`,
  }, token);
  const u = base.user;

  // 2. stars / forks of own repos (paginated)
  let stars = 0, forks = 0, cursor = null;
  for (;;) {
    const p = await gql(`
      query($login:String!, $after:String) {
        user(login:$login) {
          repositories(ownerAffiliations: OWNER, isFork: false, first: 100, after: $after) {
            pageInfo { hasNextPage endCursor }
            nodes { stargazerCount forkCount }
          }
        }
      }`, { login, after: cursor }, token);
    const r = p.user.repositories;
    for (const n of r.nodes) { stars += n.stargazerCount; forks += n.forkCount; }
    if (!r.pageInfo.hasNextPage) break;
    cursor = r.pageInfo.endCursor;
  }

  // 3. every year of calendar data -> all-time total, streaks, city
  const startYear = new Date(u.createdAt).getUTCFullYear();
  const parts = [];
  for (let y = startYear; y <= now.getUTCFullYear(); y++) {
    const to = y === now.getUTCFullYear() ? now.toISOString() : `${y}-12-31T23:59:59Z`;
    parts.push(`y${y}: contributionsCollection(from:"${y}-01-01T00:00:00Z", to:"${to}") {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }`);
  }
  const cal = await gql(`query($login:String!){ user(login:$login){ ${parts.join('\n')} } }`, { login }, token);

  const days = new Map();
  let allTotal = 0, yearTotal = 0;
  for (const [k, v] of Object.entries(cal.user)) {
    allTotal += v.contributionCalendar.totalContributions;
    if (k === `y${now.getUTCFullYear()}`) yearTotal = v.contributionCalendar.totalContributions;
    for (const w of v.contributionCalendar.weeks)
      for (const d of w.contributionDays) days.set(d.date, d.contributionCount);
  }

  // streaks
  const sorted = [...days.keys()].sort();
  let longest = 0, run = 0;
  for (const d of sorted) { if (days.get(d) > 0) { run++; longest = Math.max(longest, run); } else run = 0; }
  let current = 0, cursorDay = new Date(iso(now) + 'T00:00:00Z');
  if (!(days.get(iso(cursorDay)) > 0)) cursorDay = addDays(cursorDay, -1); // today may not be done yet
  while (days.get(iso(cursorDay)) > 0) { current++; cursorDay = addDays(cursorDay, -1); }

  // languages weighted by commit count across ALL repos you committed to
  const langs = new Map();
  for (const c of u.last.commitContributionsByRepository) {
    const name = c.repository.primaryLanguage?.name;
    if (name) langs.set(name, (langs.get(name) || 0) + c.contributions.totalCount);
  }

  return {
    login, createdAt: u.createdAt, followers: u.followers.totalCount,
    stars, forks, prTotal: u.pullRequests.totalCount, prMerged: u.merged.totalCount,
    prExternalMerged: base.extPrs.issueCount, externalRepos: u.external.totalCount,
    allTotal, yearTotal, year: now.getUTCFullYear(), currentStreak: current, longestStreak: longest,
    langs: [...langs].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    days: Object.fromEntries(days), syncedAt: iso(now),
  };
}
