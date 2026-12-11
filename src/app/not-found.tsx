import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonClass } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="font-display text-[8rem] leading-none text-sand">404</p>
      <h1 className="mt-2 font-display text-4xl">This room is not available</h1>
      <p className="mt-3 text-muted">The page you are looking for was moved, removed, or never existed.</p>
      <Link href="/browse" className={buttonClass("primary", "md", "mt-8")}>
        <ArrowLeft className="size-4" /> Back to browsing
      </Link>
    </div>
  );
}
