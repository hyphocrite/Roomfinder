import { ViewTransition } from "react";

/** Directional slide on tagged navigations, soft rise for untagged ones. Put it in each page, not a layout. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const map = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" };
  return (
    <ViewTransition enter={map} exit={map} default="none">
      {children}
    </ViewTransition>
  );
}

/** Skeleton slides down and out; content slides up and in. */
export function SuspenseReveal({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="slide-up" default="none">
      {children}
    </ViewTransition>
  );
}

export function SkeletonExit({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition exit="slide-down" default="none">
      {children}
    </ViewTransition>
  );
}
