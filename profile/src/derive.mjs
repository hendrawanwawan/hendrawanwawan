// Pure functions: raw GraphQL payload -> the small stats object the cards draw from.

// days: [{ date: "YYYY-MM-DD", count }] ascending and contiguous (GitHub calendars have no gaps).
export function streaks(days, today) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1;
  if (days[i]?.date === today && days[i].count === 0) i--; // nothing pushed yet today does not break the streak
  let current = 0;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { longest, current };
}

export function languages(repos, top = 6) {
  const by = new Map();
  for (const r of repos) for (const { size, node } of r.languages.edges) {
    const l = by.get(node.name) ?? { name: node.name, color: node.color ?? "#8b949e", size: 0 };
    l.size += size;
    by.set(node.name, l);
  }
  const all = [...by.values()].sort((a, b) => b.size - a.size);
  const total = all.reduce((s, l) => s + l.size, 0) || 1;
  const list = all.slice(0, top).map((l) => ({ name: l.name, color: l.color, pct: l.size / total }));
  const rest = all.slice(top).reduce((s, l) => s + l.size, 0);
  if (rest) list.push({ name: "Lainnya", color: "#8b949e", pct: rest / total });
  return list;
}

export function derive({ user, years }, { today, exclude = [] }) {
  const yearList = Object.entries(years)
    .map(([k, v]) => ({ year: Number(k.slice(1)), cal: v.contributionCalendar }))
    .sort((a, b) => a.year - b.year);
  const days = yearList
    .flatMap((y) => y.cal.weeks.flatMap((w) => w.contributionDays))
    .map((d) => ({ date: d.date, count: d.contributionCount }))
    .filter((d) => d.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const repos = user.repositories.nodes;
  const cal = user.contributionsCollection.contributionCalendar;
  return {
    login: user.login,
    since: Number(user.createdAt.slice(0, 4)),
    total: yearList.reduce((s, y) => s + y.cal.totalContributions, 0),
    perYear: yearList.map((y) => ({ year: y.year, total: y.cal.totalContributions })),
    ...streaks(days, today),
    activeDays: days.filter((d) => d.count > 0).length,
    last30: days.slice(-30).map((d) => d.count),
    repos: user.repositories.totalCount,
    stars: repos.reduce((s, r) => s + r.stargazerCount, 0),
    followers: user.followers.totalCount,
    prs: user.pullRequests.totalCount,
    languages: languages(repos),
    lastYear: { total: cal.totalContributions, weeks: cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, wd: d.weekday, count: d.contributionCount }))) },
    recent: repos
      .filter((r) => !r.isArchived && r.description && !exclude.includes(r.name))
      .slice(0, 6)
      .map((r) => ({ name: r.name, desc: r.description ?? "", url: r.url, stars: r.stargazerCount, pushed: r.pushedAt.slice(0, 7), lang: r.primaryLanguage })),
  };
}
