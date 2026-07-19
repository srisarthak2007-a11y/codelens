"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function NewProjectPage() {
  const router = useRouter();
  const [projectName, setProjectName] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [deployUrl, setDeployUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Session expired. Please sign in again.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        project_name: projectName,
        github_url: githubUrl,
        deploy_url: deployUrl || null,
      })
      .select("id")
      .single();

    setLoading(false);
    if (error || !data) {
      setError(error?.message ?? "Couldn't create project.");
      return;
    }

    router.push(`/dashboard/project/${data.id}`);
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-lg px-6 py-16">
        <Link href="/dashboard" className="text-sm text-text-muted hover:text-text">
          ← Back
        </Link>

        <h1 className="mt-4 text-2xl font-medium">New project</h1>
        <p className="mt-1 text-sm text-text-muted">
          Connect a public GitHub repository to review.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-text-muted">Project name</label>
            <input
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
              placeholder="SmartERP"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-text-muted">GitHub repository URL</label>
            <input
              required
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm font-display outline-none focus:border-accent"
              placeholder="https://github.com/owner/repo"
            />
            <p className="mt-1 text-xs text-text-muted">Must be public.</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-text-muted">
              Deploy URL <span className="text-text-muted/60">(optional)</span>
            </label>
            <input
              type="url"
              value={deployUrl}
              onChange={(e) => setDeployUrl(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm font-display outline-none focus:border-accent"
              placeholder="https://your-app.vercel.app"
            />
          </div>

          {error && <p className="text-sm text-sev-high">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-accent py-2.5 font-medium text-bg transition-colors hover:bg-accent/90 disabled:opacity-50"
          >
            {loading ? "Creating…" : "Create project"}
          </button>
        </form>
      </div>
    </main>
  );
}
