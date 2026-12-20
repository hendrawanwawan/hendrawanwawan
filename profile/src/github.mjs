// Live data from GitHub GraphQL. index.mjs falls back to data/stats.json when this throws.
async function gql(token, query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) throw new Error(`GitHub GraphQL ${res.status}: ${JSON.stringify(json.errors ?? json.message)}`);
  return json.data;
}

const BASE = `query($login: String!) { user(login: $login) {
  login createdAt followers { totalCount } pullRequests { totalCount }
  contributionsCollection { contributionYears contributionCalendar { totalContributions
    weeks { contributionDays { date weekday contributionCount } } } }
  repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
    totalCount
    nodes { name description url stargazerCount pushedAt isArchived primaryLanguage { name color }
      languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } } } } }`;

export async function collect(token, login) {
  const { user } = await gql(token, BASE, { login });
  if (!user) throw new Error(`GitHub user "${login}" not found`);
  // contributionYears are integers from the API, so building aliases from them is safe
  const perYear = user.contributionsCollection.contributionYears.map((y) =>
    `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }`);
  const { user: years } = await gql(token, `query($login: String!) { user(login: $login) { ${perYear.join("\n")} } }`, { login });
  return { user, years };
}
