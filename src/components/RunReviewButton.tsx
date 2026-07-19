"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RunReviewButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setLoading(true);
    setError("");

    const res = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId }),
    });
    const data = await res.json();

    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Review failed.");
      return;
    }

    router.push(`/dashboard/review/${data.reviewId}`);
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent/90 disabled:opacity-50"
      >
        {loading ? "Reviewing…" : "Run review"}
      </button>
      {loading && (
        <p className="mt-2 font-display text-xs text-text-muted">
          reading files → sending to gemini → writing findings…
        </p>
      )}
      {error && <p className="mt-2 text-sm text-sev-high">{error}</p>}
    </div>
  );
}
