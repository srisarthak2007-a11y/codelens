import type { RepoFile } from "./github";

export interface FindingResult {
  severity: "high" | "medium" | "low";
  issue: string;
  explanation: string;
  suggested_fix: string;
  file_name: string;
  line_number: number | null;
}

export interface ReviewResult {
  overall_score: number;
  summary: string;
  findings: FindingResult[];
}

const SYSTEM_PROMPT = `You are a senior software engineer performing a code review, similar to a thorough pull request review.

You will be given a set of files from a repository. Review them for:
- bugs and correctness issues
- security vulnerabilities
- bad practices / code smells
- performance concerns
- readability and maintainability

Respond with ONLY valid JSON (no markdown fences, no commentary) matching exactly this shape:
{
  "overall_score": <integer 0-100, where 100 is flawless>,
  "summary": "<2-4 sentence plain-English summary of overall code quality>",
  "findings": [
    {
      "severity": "high" | "medium" | "low",
      "issue": "<short title of the issue, under 10 words>",
      "explanation": "<why this is a problem, 1-3 sentences>",
      "suggested_fix": "<concrete fix, 1-3 sentences or a short code snippet>",
      "file_name": "<the file path this finding belongs to>",
      "line_number": <integer or null if not applicable>
    }
  ]
}

Return at most 12 findings, prioritizing the most important ones. If the code is genuinely clean, return fewer findings and say so in the summary.`;

export async function generateReview(files: RepoFile[]): Promise<ReviewResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");

  const codeBlock = files
    .map((f) => `--- FILE: ${f.path} ---\n${f.content}`)
    .join("\n\n");

  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${SYSTEM_PROMPT}\n\nFiles to review:\n\n${codeBlock}` }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned an empty response.");

  const cleaned = text.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned) as ReviewResult;
  } catch {
    throw new Error("Couldn't parse Gemini's response as JSON.");
  }
}
