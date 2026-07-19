const CODE_EXTENSIONS = [
  ".js", ".jsx", ".ts", ".tsx", ".py", ".java", ".go", ".rb",
  ".php", ".c", ".cpp", ".cs", ".rs", ".swift", ".kt",
];

const IGNORED_DIRS = [
  "node_modules", ".git", "dist", "build", ".next", "vendor", "venv",
];

const MAX_FILES = 15;
const MAX_CHARS_PER_FILE = 6000;

export interface RepoFile {
  path: string;
  content: string;
}

/** Parses "https://github.com/owner/repo" (with or without trailing slash/.git) */
export function parseGithubUrl(url: string): { owner: string; repo: string } {
  const match = url.trim().match(/github\.com\/([^/]+)\/([^/.]+)/);
  if (!match) {
    throw new Error("That doesn't look like a valid GitHub repository URL.");
  }
  return { owner: match[1], repo: match[2] };
}

async function fetchJson(url: string) {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("Repo not found. Make sure it's public and the URL is correct.");
    }
    if (res.status === 403) {
      throw new Error("GitHub API rate limit hit. Try again in a few minutes.");
    }
    throw new Error(`GitHub API error: ${res.status}`);
  }
  return res.json();
}

/** Walks the repo tree (depth-first, breadth-limited) and pulls a sample of code files. */
export async function fetchRepoFiles(owner: string, repo: string): Promise<RepoFile[]> {
  const files: RepoFile[] = [];
  const queue: string[] = [""]; // "" = repo root

  while (queue.length > 0 && files.length < MAX_FILES) {
    const dirPath = queue.shift()!;
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${dirPath}`;
    const entries = await fetchJson(apiUrl);
    const items = Array.isArray(entries) ? entries : [entries];

    for (const item of items) {
      if (files.length >= MAX_FILES) break;

      if (item.type === "dir" && !IGNORED_DIRS.includes(item.name)) {
        queue.push(item.path);
        continue;
      }

      if (item.type === "file" && CODE_EXTENSIONS.some((ext) => item.name.endsWith(ext))) {
        const fileRes = await fetch(item.download_url);
        if (!fileRes.ok) continue;
        const text = await fileRes.text();
        files.push({
          path: item.path,
          content: text.slice(0, MAX_CHARS_PER_FILE),
        });
      }
    }
  }

  if (files.length === 0) {
    throw new Error("No supported code files found in this repo (checked JS/TS/Python/Java/etc).");
  }

  return files;
}
