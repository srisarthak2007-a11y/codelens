import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="font-display text-sm font-medium tracking-tight">
          <span className="text-accent">{"//"}</span> codelens
        </span>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/login" className="text-text-muted hover:text-text transition-colors">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-accent px-4 py-2 font-medium text-bg hover:bg-accent/90 transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-5xl gap-16 px-6 py-16 md:grid-cols-2 md:py-24 md:items-center">
        <div>
          <p className="mb-4 font-display text-xs uppercase tracking-widest text-accent">
            AI code review assistant
          </p>
          <h1 className="text-4xl font-medium leading-tight tracking-tight md:text-5xl">
            Drop a repo.
            <br />
            Get a review that
            <br />
            reads like a senior&nbsp;dev.
          </h1>
          <p className="mt-6 max-w-md text-text-muted">
            Paste a public GitHub repository, and CodeLens scans it for bugs,
            security issues, and code smells — scored, severity-ranked, and
            explained in plain English.
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/signup"
              className="rounded-md bg-accent px-5 py-2.5 font-medium text-bg hover:bg-accent/90 transition-colors"
            >
              Review your first repo
            </Link>
          </div>
        </div>

        {/* Signature element: an annotated code snippet with an inline review comment */}
        <div className="rounded-lg border border-border bg-surface font-display text-sm shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-sev-high/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-sev-medium/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-sev-low/60" />
            <span className="ml-3 text-xs text-text-muted">auth.ts</span>
          </div>
          <div className="space-y-0.5 p-4 leading-relaxed">
            <p className="text-text-muted">1&nbsp;&nbsp;function login(user, pass) {"{"}</p>
            <p className="relative">
              <span className="text-text-muted">2&nbsp;&nbsp;</span>
              <span className="bg-sev-high/15 px-1 text-text">
                &nbsp;&nbsp;if (pass == user.password)
              </span>
            </p>
            <p className="text-text-muted">3&nbsp;&nbsp;&nbsp;&nbsp;grantAccess(user);</p>
            <p className="text-text-muted">4&nbsp;{"}"}</p>
          </div>
          <div className="mx-4 mb-4 rounded-md border border-sev-high/30 bg-sev-high/5 p-3">
            <div className="mb-1 flex items-center gap-2 text-xs">
              <span className="rounded-full border border-sev-high/30 bg-sev-high/10 px-2 py-0.5 uppercase text-sev-high">
                high
              </span>
              <span className="text-text-muted">line 2</span>
            </div>
            <p className="font-body text-text">
              Loose equality on a password comparison — use a constant-time
              compare and never store plaintext passwords.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-3">
          {[
            {
              label: "01",
              title: "Point at a repo",
              body: "Give CodeLens a public GitHub URL. No install, no config.",
            },
            {
              label: "02",
              title: "AI reads every file",
              body: "It scans for bugs, security holes, and bad practices — the way a reviewer would.",
            },
            {
              label: "03",
              title: "Get a ranked report",
              body: "A score, a summary, and every issue tagged by severity with a suggested fix.",
            },
          ].map((step) => (
            <div key={step.label}>
              <p className="font-display text-xs text-accent">{step.label}</p>
              <h3 className="mt-2 font-medium">{step.title}</h3>
              <p className="mt-2 text-sm text-text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
