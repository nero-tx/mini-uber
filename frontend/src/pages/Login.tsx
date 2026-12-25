import { Form, Link, useActionData, useNavigation } from "react-router";
import { buttonClass, Field } from "../components/Field";
import type { ActionData } from "../types/auth";
import { LoaderCircle, LogIn } from "lucide-react";
import { cn } from "../lib/utils";

export default function Login() {
  const data = useActionData() as ActionData | undefined;
  const busy = useNavigation().state === "submitting";

  return (
    <Form method="post" className="space-y-4" noValidate>
      <h1 className="text-2xl font-bold text-slate-900">Log in</h1>
      {data?.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {data.error}
        </p>
      )}
      <Field
        label="Phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        maxLength={11}
        minLength={11}
        autoComplete="tel"
        pattern="^01[0125][0-9]{8}$"
        placeholder="01X XXXX XXXX"
        error={data?.fieldErrors?.phone}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={data?.fieldErrors?.password}
      />
      <button className={cn("flex-center" ,buttonClass)} disabled={busy}>
        {busy ? (
          <>
            <LoaderCircle className="mr-2 size-4 animate-spin" />
            Logging in…
          </>
        ) : (
          <>
            <LogIn className="mr-2 size-4" />
            Log in
          </>
        )}
      </button>
      <p className="text-center text-sm text-slate-600">
        No account?{" "}
        <Link to="/register" className="font-medium text-sky-800 underline">
          Create one
        </Link>
      </p>
    </Form>
  );
}
