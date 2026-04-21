"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { api, ApiError } from "@/lib/api";

type SignupForm = {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
};

type Errors = Partial<Record<keyof SignupForm | "_", string>>;

function validate(form: SignupForm): Errors {
  const errs: Errors = {};
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email.";
  if (!/^[a-z0-9_]{3,15}$/i.test(form.username))
    errs.username = "Letters, numbers, underscores. 3–15 chars.";
  if (form.password.length < 8) errs.password = "Password must be at least 8 characters.";
  if (form.confirmPassword !== form.password) errs.confirmPassword = "Passwords do not match.";
  return errs;
}

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState<SignupForm>({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const allFilled = Object.values(form).every((v) => v.length > 0);
  const canSubmit = allFilled && !submitting;

  function update<K extends keyof SignupForm>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const fieldErrs = validate(form);
    if (Object.keys(fieldErrs).length) {
      setErrors(fieldErrs);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      await api.post("/api/auth/signup", form);
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });
      if (res?.error) {
        setErrors({ _: "Signed up but login failed — try logging in." });
        router.push("/login");
        return;
      }
      router.push("/");
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError && e.field) {
        setErrors({ [e.field as keyof SignupForm]: e.message });
      } else if (e instanceof ApiError) {
        setErrors({ _: e.message });
      } else {
        setErrors({ _: "Something went wrong." });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-4" noValidate>
      <h1 className="text-2xl font-semibold">Create your account</h1>

      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={(v) => update("email", v)}
        error={errors.email}
        disabled={submitting}
      />

      <Field
        id="username"
        label="Username"
        type="text"
        autoComplete="username"
        value={form.username}
        onChange={(v) => update("username", v)}
        error={errors.username}
        disabled={submitting}
      />

      <Field
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        value={form.password}
        onChange={(v) => update("password", v)}
        error={errors.password}
        disabled={submitting}
      />

      <Field
        id="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={form.confirmPassword}
        onChange={(v) => update("confirmPassword", v)}
        error={errors.confirmPassword}
        disabled={submitting}
      />

      {errors._ && (
        <p role="alert" className="text-sm text-red-400">{errors._}</p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-md bg-white px-4 py-2 text-sm font-medium text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Creating account…" : "Sign Up"}
      </button>
    </form>
  );
}

type FieldProps = {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  disabled?: boolean;
};

function Field({ id, label, type, autoComplete, value, onChange, error, disabled }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm text-neutral-300">{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-500 disabled:opacity-50"
      />
      {error && (
        <p id={errorId} className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
