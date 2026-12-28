"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/button";
import { TextField } from "./ui/field";

type FieldName = "username" | "email" | "password";

const checks: Record<FieldName, (value: string, isNew: boolean) => string | false> = {
  username: (value) => !/^[a-zA-Z0-9_]{3,20}$/.test(value) && "Use 3 to 20 letters, numbers or underscores.",
  email: (value) => !/^\S+@\S+\.\S+$/.test(value) && "Enter a full email address.",
  password: (value, isNew) => (isNew ? value.length < 10 && "Use at least 10 characters." : !value && "Enter your password."),
};

/** Checks the fields, then moves on. Supabase calls go in `submit` when accounts are connected. */
export function AuthForm({ fields, isNew = false, submitLabel, next }: { fields: FieldName[]; isNew?: boolean; submitLabel: string; next: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found: typeof errors = {};
    for (const field of fields) {
      const problem = checks[field](String(data.get(field)), isNew);
      if (problem) found[field] = problem;
    }
    setErrors(found);
    if (Object.keys(found).length === 0) router.push(next);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {fields.includes("username") && <TextField label="Username" name="username" autoComplete="username" autoCapitalize="none" error={errors.username} />}
      {fields.includes("email") && <TextField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />}
      {fields.includes("password") && (
        <TextField
          label="Password" name="password" type="password" autoComplete={isNew ? "new-password" : "current-password"}
          error={errors.password} hint={isNew ? "At least 10 characters." : undefined}
        />
      )}
      <Button type="submit" variant="primary" forward className="w-full">{submitLabel}</Button>
    </form>
  );
}

export function AuthTitle({ title, body }: { title: string; body: string }) {
  return (
    <header className="mb-8">
      <h1 className="headline text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg leading-snug text-soft">{body}</p>
    </header>
  );
}
