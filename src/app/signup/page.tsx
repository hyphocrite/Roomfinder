import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Create an owner account" };

export default function SignupPage() {
  return (
    <AuthShell title="List your boarding house" subtitle="Create a free owner account. Your listings go live after an admin reviews them.">
      <SignupForm />
    </AuthShell>
  );
}
