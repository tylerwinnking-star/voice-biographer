import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-md rounded-2xl bg-sand p-10">
        <Link href="/" className="font-serif text-lg font-semibold">
          Voice Biographer
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-semibold">Let&rsquo;s get started</h1>
        <p className="mt-2 text-muted">Enter your email and we&rsquo;ll send you a secure sign-in link.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
