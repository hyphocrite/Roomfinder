import { Suspense } from "react";
import { DashboardFrame, DashboardSkeleton } from "@/components/dashboard/frame";

export default function Layout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
