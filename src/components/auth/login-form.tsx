"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const sp = useSearchParams();
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={sp.get("next") ?? "/dashboard"} />
      <Field label="Email"><input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="you@example.com" /></Field>
      <Field label="Password"><PasswordInput name="password" autoComplete="current-password" required placeholder="••••••••" /></Field>
      <AnimatePresence>
        {state?.error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -8, 8, -4, 4, 0] }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
            {state.error}
          </motion.p>
        )}
      </AnimatePresence>
      <Button type="submit" size="lg" className="w-full" loading={pending}>Sign in</Button>
      <p className="text-center text-sm text-muted">
        New owner? <Link href="/signup" className="font-medium text-ink underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
