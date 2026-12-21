import { writeFile, mkdir } from "node:fs/promises";

const user = process.env.GH_USER;
const token = process.env.GITHUB_TOKEN;

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "nehir-site",
};
if (token) headers.Authorization = `Bearer ${token}`;

const res = await fetch(
  `https://api.github.com/users/${user}/repos?sort=pushed&per_page=100`,
  { headers }
);
if (!res.ok) throw new Error(`GitHub hatası: ${res.status}`);
const repos = await res.json();

const projects = repos
  // fork'ları, arşivlenmişleri ve profil reposunu atla
  .filter((r) => !r.fork && !r.archived && r.name !== `${user}.github.io`)
  .map((r) => ({
    name: r.name,
    description: r.description ?? "",
    url: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    topics: r.topics ?? [],
    updatedAt: r.pushed_at,
    stars: r.stargazers_count,
  }));

await mkdir("data", { recursive: true });
await writeFile(
  "data/projects.json",
  JSON.stringify({ generatedAt: new Date().toISOString(), projects }, null, 2)
);

console.log(`${projects.length} proje yazıldı.`);
