import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Elemen di sisi kanan dalam input, mis. tombol tampilkan password. */
  endAdornment?: ReactNode;
}

// forwardRef supaya kompatibel dengan {...register("name")} dari react-hook-form.
export const AuthInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, endAdornment, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "block w-full rounded-lg border px-3 py-2 text-sm shadow-sm",
              "focus:outline-none focus:ring-2 disabled:bg-gray-100",
              error
                ? "border-red-500 focus:ring-red-500/30"
                : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/30",
              endAdornment && "pr-10",
              className,
            )}
            {...props}
          />
          {endAdornment && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">{endAdornment}</div>
          )}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);
AuthInput.displayName = "Input";