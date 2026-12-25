import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

export function Field({ label, name, error, ...props }: Props) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        name={name}
        aria-invalid={!!error}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-sky-800 focus:ring-2 focus:ring-yellow-400 aria-invalid:border-red-500"
        {...props}
        placeholder={props.placeholder ?? label}
      />
      {error && (
        <span className="mt-1 block text-sm text-red-600">{error}</span>
      )}
    </label>
  );
}

export const buttonClass =
  "w-full rounded-lg bg-yellow-400 py-2.5 font-semibold text-slate-900 hover:bg-yellow-300 focus-visible:ring-2 focus-visible:ring-sky-900 disabled:opacity-60";
