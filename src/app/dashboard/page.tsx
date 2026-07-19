import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: projects } = await supabase
    .from("projects")
    .select("id, project_name, github_url, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen">
      <Navbar email={user?.email} />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium">Your projects</h1>
            <p className="mt-1 text-sm text-text-muted">
              Every repo you&apos;ve connected for review.
            </p>
          </div>
          <Link
            href="/dashboard/new"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg hover:bg-accent/90 transition-colors"
          >
            + New project
          </Link>
        </div>

        {!projects || projects.length === 0 ? (
          <div className="mt-16 rounded-lg border border-dashed border-border p-12 text-center">
            <p className="font-display text-sm text-text-muted">no projects yet</p>
            <p className="mt-2 text-sm text-text-muted">
              Connect a public GitHub repo to run your first review.
            </p>
            <Link
              href="/dashboard/new"
              className="mt-4 inline-block text-sm text-accent hover:underline"
            >
              Add your first project →
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-3">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/dashboard/project/${p.id}`}
                className="group flex items-center justify-between rounded-lg border border-border bg-surface px-5 py-4 transition-colors hover:bg-surface-hover"
              >
                <div>
                  <p className="font-medium">{p.project_name}</p>
                  <p className="mt-0.5 font-display text-xs text-text-muted">
                    {p.github_url.replace("https://github.com/", "")}
                  </p>
                </div>
                <span className="text-text-muted transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
