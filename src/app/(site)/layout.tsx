import { Suspense } from "react";
import { Navbar, NavbarLive } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NavAuth, NavAuthFallback } from "@/components/layout/nav-auth";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const auth = (
    <Suspense fallback={<NavAuthFallback />}>
      <NavAuth />
    </Suspense>
  );
  return (
    <>
      <Suspense fallback={<Navbar auth={auth} pathname="" />}>
        <NavbarLive auth={auth} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
