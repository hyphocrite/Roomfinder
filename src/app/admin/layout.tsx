import { Suspense } from "react";
import { DashboardFrame, DashboardSkeleton } from "@/components/dashboard/frame";

export default function Layout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardFrame adminOnly>{children}</DashboardFrame>
    </Suspense>
  );
}
