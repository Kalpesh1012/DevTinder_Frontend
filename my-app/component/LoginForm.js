"use client";

import { useRouter } from "next/navigation";
import Button from "@/commonComponent/Button";
import Input from "@/commonComponent/Input";

export default function LoginForm() {
  const router = useRouter();

  function handleSubmit(event) {
    event.preventDefault();
    router.push("/feed");
  }

  return (
    <form className="w-full max-w-[420px]" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-semibold tracking-tight text-white">
        Welcome back
      </h2>

      <div className="mt-8 flex flex-col gap-5">
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@dev.com"
          autoComplete="email"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
        />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Button type="submit">Sign in</Button>
        <Button variant="outline" href="/signup">
          Create account
        </Button>
      </div>
    </form>
  );
}
