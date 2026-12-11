export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Common copy-paste mistakes when setting the variables in .env.local or a host such as Vercel. */
function envProblem(): string | null {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return "Supabase is not configured. Copy .env.example to .env.local (or set them in your host's environment variables) and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.";
  }
  if (SUPABASE_URL.includes("your-project-ref") || SUPABASE_KEY.includes("your-publishable")) {
    return "The Supabase variables still have the example values from .env.example. Use your project's URL and publishable key from Supabase → Project Settings → API.";
  }
  for (const [name, value] of [["NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL], ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", SUPABASE_KEY]] as const) {
    if (/^\s|\s$/.test(value) || /^["']|["']$/.test(value)) return `${name} has extra spaces or quotes around it. Paste the bare value.`;
  }
  if (!/^https?:\/\/[^\s/]+\/?$/.test(SUPABASE_URL)) {
    return "NEXT_PUBLIC_SUPABASE_URL should look like https://<project-id>.supabase.co (no path).";
  }
  if (SUPABASE_KEY.startsWith("sb_secret_")) {
    return "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is a secret key. Use the publishable (sb_publishable_…) key: anything NEXT_PUBLIC_ is sent to browsers.";
  }
  return null;
}

export function assertSupabaseEnv() {
  const problem = envProblem();
  if (problem) throw new Error(problem);
}
