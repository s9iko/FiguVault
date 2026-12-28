"use client";

import { startTransition, useActionState } from "react";
import type { AccountField, FormState } from "@/lib/account";
import { Button } from "./ui/button";
import { TextField } from "./ui/field";

export function AuthForm({ action, fields, isNew = false, submitLabel }: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  fields: AccountField[];
  /** For choosing a password rather than entering one */
  isNew?: boolean;
  submitLabel: string;
}) {
  const [{ errors = {}, message }, send, pending] = useActionState(action, {});

  return (
    <form
      action={send} noValidate className="space-y-5"
      onSubmit={(event) => {
        // Sent by hand because React empties the fields after a form action
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
    >
      {fields.includes("username") && <TextField label="Username" name="username" autoComplete="username" autoCapitalize="none" error={errors.username} />}
      {fields.includes("email") && <TextField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />}
      {fields.includes("password") && (
        <TextField
          label={isNew && !fields.includes("email") ? "New password" : "Password"} name="password" type="password" autoComplete={isNew ? "new-password" : "current-password"}
          error={errors.password} hint={isNew ? "At least 10 characters." : undefined}
        />
      )}
      <p role="alert" className="text-loss empty:hidden">{message}</p>
      <Button type="submit" variant="primary" forward disabled={pending} className="w-full">{submitLabel}</Button>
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
