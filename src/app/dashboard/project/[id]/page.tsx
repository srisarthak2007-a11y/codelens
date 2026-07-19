import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import RunReviewButton from "@/components/RunReviewButton";
import ScoreRing from "@/components/ScoreRing";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: project } = await supabase
    .from("projects")
    .select("id, project_name, github_url, deploy_url, created_at")
    .eq("id", id)
    .single();

  if (!project) notFound();

  const { data: reviews } = await supabase
    .from("reviews")
    .select("id, overall_score, summary, created_at")
    .eq("project_id", id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen">
      <Navbar email={user?.email} />

      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-text-muted hover:text-text">
          ← All projects
        </Link>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium">{project.project_name}</h1>
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-display text-sm text-text-muted hover:text-accent"
            >
              {project.github_url.replace("https://", "")}
            </a>
            {project.deploy_url && (
              <a
                href={project.deploy_url}
                target="_blank"
                rel="noreferrer"
                className="ml-3 font-display text-sm text-text-muted hover:text-accent"
              >
                ↗ live demo
              </a>
            )}
          </div>
          <RunReviewButton projectId={project.id} />
        </div>

        <h2 className="mt-10 text-sm font-medium text-text-muted">Review history</h2>

        {!reviews || reviews.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border p-10 text-center">
            <p className="font-display text-sm text-text-muted">no reviews yet</p>
            <p className="mt-2 text-sm text-text-muted">
              Run your first review to see a score and findings here.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {reviews.map((r) => (
              <Link
                key={r.id}
                href={`/dashboard/review/${r.id}`}
                className="flex items-center gap-4 rounded-lg border border-border bg-surface px-5 py-4 transition-colors hover:bg-surface-hover"
              >
                <ScoreRing score={r.overall_score} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm text-text">{r.summary}</p>
                  <p className="mt-1 font-display text-xs text-text-muted">
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
