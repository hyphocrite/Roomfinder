import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getViewer } from "@/lib/auth";
import { buttonClass } from "@/components/ui/button-styles";

export async function NavAuth() {
  const viewer = await getViewer();
  if (viewer) {
    return (
      <Link href={viewer.profile.role === "admin" ? "/admin" : "/dashboard"} className={buttonClass("primary", "sm", "pl-4")}>
        {viewer.profile.role === "admin" ? "Admin" : "My listings"}
        <ArrowUpRight className="size-3.5" />
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <Link href="/login" className={buttonClass("ghost", "sm")}>Sign in</Link>
      <Link href="/signup" className={buttonClass("primary", "sm")}>List your place</Link>
    </div>
  );
}

export function NavAuthFallback() {
  return <div className="skeleton h-9 w-36 rounded-full" />;
}
