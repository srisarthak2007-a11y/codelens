import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import ScoreRing from "@/components/ScoreRing";
import SeverityBadge from "@/components/SeverityBadge";

const SEVERITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: review } = await supabase
    .from("reviews")
    .select("id, overall_score, summary, created_at, project_id, projects(project_name)")
    .eq("id", id)
    .single();

  if (!review) notFound();

  const { data: findings } = await supabase
    .from("review_findings")
    .select("id, severity, issue, explanation, suggested_fix, file_name, line_number")
    .eq("review_id", id);

  const sorted = [...(findings ?? [])].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  );

  const projectName = (review as unknown as { projects: { project_name: string } }).projects
    ?.project_name;

  return (
    <main className="min-h-screen">
      <Navbar email={user?.email} />

      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link
          href={`/dashboard/project/${review.project_id}`}
          className="text-sm text-text-muted hover:text-text"
        >
          ← {projectName ?? "Back to project"}
        </Link>

        <div className="mt-4 flex items-start gap-5 rounded-lg border border-border bg-surface p-6">
          <ScoreRing score={review.overall_score} size={72} />
          <div>
            <p className="font-display text-xs uppercase tracking-widest text-text-muted">
              overall score
            </p>
            <p className="mt-2 text-sm text-text">{review.summary}</p>
            <p className="mt-3 font-display text-xs text-text-muted">
              {new Date(review.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-medium text-text-muted">
          {sorted.length} finding{sorted.length !== 1 && "s"}
        </h2>

        <div className="mt-4 grid gap-3">
          {sorted.map((f) => (
            <div key={f.id} className="rounded-lg border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={f.severity} />
                <span className="font-display text-xs text-text-muted">
                  {f.file_name}
                  {f.line_number ? `:${f.line_number}` : ""}
                </span>
              </div>
              <p className="mt-3 font-medium">{f.issue}</p>
              <p className="mt-1.5 text-sm text-text-muted">{f.explanation}</p>
              <div className="mt-3 rounded-md border border-sev-low/20 bg-sev-low/5 p-3">
                <p className="font-display text-xs uppercase tracking-wide text-sev-low">
                  suggested fix
                </p>
                <p className="mt-1 text-sm text-text">{f.suggested_fix}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
