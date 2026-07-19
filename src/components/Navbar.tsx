"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Navbar({ email }: { email?: string }) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="font-display text-sm font-medium tracking-tight">
          <span className="text-accent">{"//"}</span> codelens
        </Link>
        <div className="flex items-center gap-4">
          {email && <span className="text-sm text-text-muted">{email}</span>}
          <button
            onClick={handleLogout}
            className="text-sm text-text-muted transition-colors hover:text-text"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
