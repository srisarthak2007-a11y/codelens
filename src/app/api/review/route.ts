import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseGithubUrl, fetchRepoFiles } from "@/lib/github";
import { generateReview } from "@/lib/gemini";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { projectId } = await request.json();
  if (!projectId) {
    return NextResponse.json({ error: "projectId is required." }, { status: 400 });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, github_url, user_id")
    .eq("id", projectId)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  try {
    const { owner, repo } = parseGithubUrl(project.github_url);
    const files = await fetchRepoFiles(owner, repo);
    const review = await generateReview(files);

    const { data: savedReview, error: reviewError } = await supabase
      .from("reviews")
      .insert({
        project_id: project.id,
        overall_score: review.overall_score,
        summary: review.summary,
      })
      .select("id")
      .single();

    if (reviewError || !savedReview) {
      throw new Error(reviewError?.message ?? "Couldn't save review.");
    }

    if (review.findings.length > 0) {
      const { error: findingsError } = await supabase.from("review_findings").insert(
        review.findings.map((f) => ({
          review_id: savedReview.id,
          severity: f.severity,
          issue: f.issue,
          explanation: f.explanation,
          suggested_fix: f.suggested_fix,
          file_name: f.file_name,
          line_number: f.line_number,
        }))
      );
      if (findingsError) throw new Error(findingsError.message);
    }

    return NextResponse.json({ reviewId: savedReview.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
