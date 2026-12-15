import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import LoginForm from "./login-form";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Sign in | ${BRAND}` };

export default function LoginPage() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-20">
      <div className="w-full max-w-md rounded-2xl bg-sand p-6 sm:p-10">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-serif text-lg font-semibold"
        >
          In Their Voice
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-semibold">
          Let&rsquo;s get started
        </h1>
        <p className="mt-2 text-muted">
          Enter your email and we&rsquo;ll send you a secure sign-in link.
        </p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
