"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useActionState, useState } from "react";
import { signUp } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { cn } from "@/lib/format";
import { PasswordInput } from "./password-input";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, null);
  const [pw, setPw] = useState("");
  const strength = Math.min(4, [pw.length >= 8, /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length);
  return (
    <form action={action} className="space-y-4">
      <Field label="Full name"><input name="full_name" required className={inputClass} placeholder="Juan Dela Cruz" /></Field>
      <Field label="Mobile number" hint="Optional"><input name="phone" className={inputClass} placeholder="09xx xxx xxxx" /></Field>
      <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" /></Field>
      <Field label="Password">
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={pw} onChange={(e) => setPw(e.target.value)} />
        <div className="mt-2 flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <motion.span
                className={cn("block h-full", strength <= 1 ? "bg-danger" : strength <= 2 ? "bg-warning" : "bg-success")}
                animate={{ width: i < strength ? "100%" : "0%" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              />
            </span>
          ))}
        </div>
      </Field>
      <AnimatePresence>
        {state?.error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</motion.p>
        )}
        {state?.message && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{state.message}</motion.p>
        )}
      </AnimatePresence>
      <Button type="submit" size="lg" className="w-full" loading={pending}>Create owner account</Button>
      <p className="text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </form>
  );
}
